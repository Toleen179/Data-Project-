using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using RescueSystem;

namespace EmergencyRescueSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HospitalsController : ControllerBase
    {
        private static readonly string RescuedFile = Path.Combine(AppContext.BaseDirectory, "App_Data", "rescued-cases.json");
        private static readonly object FileLock = new();
        private static readonly JsonSerializerOptions JsonOpts = new() { WriteIndented = true };

        private readonly SinglyLinkedList _hospitals;
        private readonly EmergencyPriorityQueue _pq;
        private readonly RequestManager _requests;

        public HospitalsController(SinglyLinkedList hospitals, EmergencyPriorityQueue pq, RequestManager requests)
        {
            _hospitals = hospitals;
            _pq = pq;
            _requests = requests;

            if (_hospitals.GetAll().Count == 0)
            {
                _hospitals.AddLast(new Hospital("مستشفى الأزهر الجامعي (دمياط الجديدة)", 1, 18, "دمياط الجديدة", "0572401111", 2));
                _hospitals.AddLast(new Hospital("مستشفى دمياط التخصصي", 2, 24, "دمياط", "0572334455", 1));
                _hospitals.AddLast(new Hospital("مستشفى المنصورة الجامعي", 3, 30, "الدقهلية", "0502202200", 1));
            }
        }

        // 1. المستشفيات (SinglyLinkedList)
        [HttpGet] public IActionResult GetAllHospitals() => Ok(_hospitals.GetAll());

        [HttpGet("{id:int}")]
        public IActionResult GetHospitalById(int id)
        {
            var h = _hospitals.Search(id);
            return h == null ? NotFound(new { message = "المستشفى غير موجود" }) : Ok(h);
        }

        [HttpPost]
        public IActionResult AddHospital([FromBody] CreateHospitalDto dto)
        {
            var h = new Hospital(dto.Name, dto.Id, dto.AvailableBeds, dto.Location, dto.PhoneNumber, dto.LocationNodeId);
            if (dto.AddFirst) _hospitals.AddFirst(h); else _hospitals.AddLast(h);
            return CreatedAtAction(nameof(GetHospitalById), new { id = h.Id }, h);
        }

        [HttpPut("{id:int}")]
        public IActionResult UpdateHospital(int id, [FromBody] UpdateHospitalDto dto) =>
            _hospitals.Update(id, dto.Name, dto.Location, dto.AvailableBeds, dto.PhoneNumber, dto.LocationNodeId)
                ? Ok(new { message = "تم تحديث بيانات المستشفى بنجاح" }) : NotFound(new { message = "المستشفى غير موجود" });

        [HttpDelete("{id:int}")]
        public IActionResult DeleteHospital(int id) =>
            _hospitals.Delete(id) ? Ok(new { message = "تم حذف المستشفى بنجاح" }) : NotFound(new { message = "المستشفى غير موجود" });

        // 2. البلاغات وطابور الأولوية (PriorityQueue)
        [HttpGet("requests")] public IActionResult GetAllRequests() => Ok(_requests.GetAll());
        [HttpGet("requests/waiting")] public IActionResult GetWaitingRequests() => Ok(_requests.GetWaiting());
        [HttpGet("requests/priority-queue")]
        public IActionResult GetPriorityQueueItems() =>
            Ok(_pq.GetAll().Select(x => new { x.RequestId, x.Priority, x.PriorityName }));

        [HttpPost("requests")]
        public IActionResult AddEmergencyRequest([FromBody] CreateEmergencyRequestDto dto)
        {
            var req = _requests.AddRequest(dto.PatientName, dto.Location, dto.CaseType, dto.Severity, dto.BloodType, dto.EstimatedMinutes);
            _pq.Enqueue(req.Id, req.Severity);
            return Ok(new { message = "تم تسجيل بلاغ الطوارئ وإضافته لطابور الأولوية", request = req });
        }

        [HttpPost("requests/dispatch-next")]
        public IActionResult DispatchNext()
        {
            int? nextId = _pq.Dequeue();
            if (nextId == null) return BadRequest(new { message = "لا توجد حالات منتظرة" });

            var req = _requests.SearchById(nextId.Value);
            if (req == null) return NotFound(new { message = "بيانات البلاغ غير موجودة" });

            req.Status = "Processing";
            bool isCritical = req.Severity == 1;

            return Ok(new
            {
                message = "تم إخراج الإسعاف وإرسال أمر تجهيز غرفة العمليات",
                dispatchedRequest = req,
                operatingRoomOrder = new
                {
                    OrderId = $"OR-{req.Id}",
                    RequestId = req.Id,
                    req.PatientName,
                    req.BloodType,
                    req.Severity,
                    IsCritical = isCritical,
                    req.EstimatedMinutes,
                    OperatingRoomAlert = isCritical
                        ? $"🚨 حالة حرجة: تجهيز فوري لغرفة العمليات وتحضير أكياس دم ({req.BloodType}) خلال {req.EstimatedMinutes} دقيقة!"
                        : $"تجهيز غرفة العمليات لاستقبال المريض مع تأكيد فصيلة الدم ({req.BloodType})."
                }
            });
        }

        [HttpPost("requests/{id:int}/enter-or")]
        public IActionResult ConfirmEnteredOperatingRoom(int id)
        {
            var req = _requests.SearchById(id);
            if (req == null) return NotFound(new { message = "البلاغ غير موجود" });

            _requests.MarkEnteredOperatingRoom(id);
            return Ok(new { arrivalMessage = $"✅ تم وصول المريض ({req.PatientName} • فصيلة الدم: {req.BloodType}) ودخل غرفة العمليات.", request = req });
        }

        // 3. حفظ واسترجاع الحالات (JSON)
        [HttpGet("rescued-cases")]
        public IActionResult GetRescuedCases()
        {
            lock (FileLock)
            {
                if (!System.IO.File.Exists(RescuedFile)) return Ok(Array.Empty<object>());
                var json = System.IO.File.ReadAllText(RescuedFile);
                return string.IsNullOrWhiteSpace(json) ? Ok(Array.Empty<object>()) : Content(json, "application/json");
            }
        }

        [HttpPost("rescued-cases")]
        public IActionResult SaveRescuedCases([FromBody] JsonElement cases)
        {
            lock (FileLock)
            {
                Directory.CreateDirectory(Path.GetDirectoryName(RescuedFile)!);
                System.IO.File.WriteAllText(RescuedFile, JsonSerializer.Serialize(cases, JsonOpts));
                return Ok(new { message = "تم الحفظ بنجاح" });
            }
        }

        // 4. الخريطة وأقصر مسار (Graph + Dijkstra)
        [HttpGet("route/nearest-hospital")]
        public IActionResult GetNearestHospital([FromQuery] string city, [FromQuery] string from, [FromQuery] string lang = "ar")
        {
            Graph.Language = lang == "en" ? "en" : "ar";
            var res = CityMaps.GetCity(city).NearestHospital(from);
            return res.Found ? Ok(res) : NotFound(new { message = "لم يتم العثور على مسار" });
        }

        [HttpGet("route/shortest")]
        public IActionResult GetShortestPath([FromQuery] string city, [FromQuery] string from, [FromQuery] string to, [FromQuery] string lang = "ar")
        {
            Graph.Language = lang == "en" ? "en" : "ar";
            var res = CityMaps.GetCity(city).ShortestPath(from, to);
            return res.Found ? Ok(res) : NotFound(new { message = "لم يتم العثور على مسار" });
        }

        [HttpPost("route/reset-traffic")]
        public IActionResult ResetCityTraffic([FromQuery] string city)
        {
            CityMaps.GetCity(city).ResetTraffic();
            return Ok(new { message = "تم تصفير الزحام" });
        }
    }

    public record CreateHospitalDto(string Name, int Id, int AvailableBeds, string Location, string PhoneNumber, int LocationNodeId, bool AddFirst = false);
    public record UpdateHospitalDto(string Name, string Location, int AvailableBeds, string PhoneNumber, int? LocationNodeId);
    public record CreateEmergencyRequestDto(string PatientName, string Location, string CaseType = "Emergency", int Severity = 1, string BloodType = "O+", int EstimatedMinutes = 3);
}