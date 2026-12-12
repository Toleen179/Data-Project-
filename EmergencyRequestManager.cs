public class EmergencyRequest
{
    public int Id { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string CaseType { get; set; } = string.Empty;
    public int Severity { get; set; } = 3; // 1 = Critical, 2 = Medium, 3 = Normal
    public string BloodType { get; set; } = "O+";
    public int EstimatedMinutes { get; set; } = 3;
    public DateTime Time { get; set; }
    public string Status { get; set; } = "Waiting";
}

public class RequestManager
{
    private readonly PriorityQueue<EmergencyRequest, (int Severity, int Id)> pq = new();
    private EmergencyRequest[] arr = new EmergencyRequest[100];
    private int count = 0, nextId = 1;

    public EmergencyRequest AddRequest(string name, string location, string caseType, int severity = 3, string blood = "O+", int mins = 3)
    {
        if (count >= arr.Length) Array.Resize(ref arr, arr.Length * 2);

        var req = new EmergencyRequest
        {
            Id = nextId++,
            PatientName = name,
            Location = location,
            CaseType = caseType,
            Severity = Math.Clamp(severity, 1, 3),
            BloodType = string.IsNullOrWhiteSpace(blood) ? "O+" : blood.Trim(),
            EstimatedMinutes = Math.Max(1, mins),
            Time = DateTime.Now
        };

        pq.Enqueue(req, (req.Severity, req.Id));
        return arr[count++] = req;
    }

    public EmergencyRequest? ProcessNext()
    {
        if (pq.Count == 0) return null;
        var req = pq.Dequeue();
        req.Status = "Processing";
        return req;
    }

    public bool MarkEnteredOperatingRoom(int id)
    {
        var req = SearchById(id);
        if (req == null) return false;
        req.Status = "EnteredOR";
        return true;
    }

    public EmergencyRequest[] GetWaiting() =>
        pq.UnorderedItems.Select(x => x.Element).OrderBy(r => r.Severity).ThenBy(r => r.Id).ToArray();

    public EmergencyRequest[] GetAll()
    {
        var res = new EmergencyRequest[count];
        Array.Copy(arr, res, count);
        return res;
    }

    public EmergencyRequest? SearchById(int id)
    {
        for (int i = 0; i < count; i++)
            if (arr[i].Id == id) return arr[i];
        return null;
    }
}
