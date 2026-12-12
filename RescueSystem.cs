namespace RescueSystem
{
    public class PathResult
    {
        public List<string> Path { get; set; } = new();
        public int Distance { get; set; }
        public bool Found { get; set; }
    }

    public class Graph
    {
        private const int INF = int.MaxValue;
        public static string Language = "ar";

        private readonly string[] namesAr;
        private readonly string[] namesEn;
        private readonly bool[] isHospital;
        private readonly int[,] baseMatrix;
        private int[,] matrix;
        private int count = 0;
        private int[] dist = Array.Empty<int>();
        private int[] prev = Array.Empty<int>();

        public Graph(int size)
        {
            namesAr = new string[size];
            namesEn = new string[size];
            isHospital = new bool[size];
            baseMatrix = new int[size, size];
            matrix = new int[size, size];
        }

        public int AddNode(string ar, string en, bool hospital)
        {
            namesAr[count] = ar;
            namesEn[count] = en;
            isHospital[count] = hospital;
            return count++;
        }

        public void AddRoad(int a, int b, int min)
        {
            baseMatrix[a, b] = baseMatrix[b, a] = min;
            matrix[a, b] = matrix[b, a] = min;
        }

        public void SetTraffic(int a, int b, int mult = 2)
        {
            if (baseMatrix[a, b] <= 0) return;
            int cost = baseMatrix[a, b] * Math.Max(1, mult);
            matrix[a, b] = matrix[b, a] = cost;
        }

        public void BlockRoad(int a, int b) => matrix[a, b] = matrix[b, a] = 0;
        public void ResetTraffic() => matrix = (int[,])baseMatrix.Clone();

        public string[] GetNodeNames()
        {
            string[] names = new string[count];
            for (int i = 0; i < count; i++)
                names[i] = NameOf(i);
            return names;
        }

        public PathResult ShortestPath(string from, string to)
        {
            int s = IndexOf(from), e = IndexOf(to);
            if (s == -1 || e == -1) return new PathResult();

            Dijkstra(s);
            return BuildResult(e);
        }

        public PathResult NearestHospital(string from)
        {
            int s = IndexOf(from);
            if (s == -1) return new PathResult();

            Dijkstra(s);

            int best = -1;
            for (int i = 0; i < count; i++)
            {
                if (isHospital[i] && dist[i] != INF && (best == -1 || dist[i] < dist[best]))
                    best = i;
            }

            return best == -1 ? new PathResult() : BuildResult(best);
        }

        private void Dijkstra(int start)
        {
            dist = new int[count];
            prev = new int[count];
            bool[] visited = new bool[count];

            for (int i = 0; i < count; i++)
            {
                dist[i] = INF;
                prev[i] = -1;
            }
            dist[start] = 0;

            for (int step = 0; step < count; step++)
            {
                int u = -1;
                for (int i = 0; i < count; i++)
                {
                    if (!visited[i] && dist[i] != INF && (u == -1 || dist[i] < dist[u]))
                        u = i;
                }

                if (u == -1) break;
                visited[u] = true;

                for (int v = 0; v < count; v++)
                {
                    if (matrix[u, v] > 0 && !visited[v] && dist[u] + matrix[u, v] < dist[v])
                    {
                        dist[v] = dist[u] + matrix[u, v];
                        prev[v] = u;
                    }
                }
            }
        }

        private PathResult BuildResult(int end)
        {
            if (dist[end] == INF) return new PathResult();

            var res = new PathResult { Distance = dist[end], Found = true };
            for (int c = end; c != -1; c = prev[c])
                res.Path.Add(NameOf(c));

            res.Path.Reverse();
            return res;
        }

        private string NameOf(int i) => Language == "en" ? namesEn[i] : namesAr[i];

        private int IndexOf(string name)
        {
            for (int i = 0; i < count; i++)
                if (namesAr[i] == name || namesEn[i] == name) return i;
            return -1;
        }
    }

    public static class CityMaps
    {
        private static Graph Create((string ar, string en, bool hosp)[] nodes, (int a, int b, int w)[] roads)
        {
            var g = new Graph(nodes.Length);
            foreach (var n in nodes) g.AddNode(n.ar, n.en, n.hosp);
            foreach (var r in roads) g.AddRoad(r.a, r.b, r.w);
            return g;
        }

        private static readonly Graph cairo = Create(
            new[] { ("مستشفى عين شمس التخصصي", "Ain Shams Specialized Hospital", true), ("مستشفى القصر العيني", "Qasr Al-Ainy Hospital", true), ("مستشفى مدينة نصر التخصصي", "Nasr City Specialized Hospital", true), ("مصر الجديدة", "Heliopolis", false), ("وسط البلد / التحرير", "Downtown / Tahrir", false), ("مدينة نصر", "Nasr City", false), ("المعادي", "Maadi", false), ("التجمع الخامس", "Fifth Settlement", false) },
            new[] { (0, 3, 3), (3, 4, 5), (1, 4, 4), (4, 5, 6), (3, 5, 4), (5, 2, 3), (5, 6, 7), (1, 6, 6), (6, 7, 8), (2, 7, 5) });

        private static readonly Graph damietta = Create(
            new[] { ("مستشفى دمياط التخصصي", "Damietta Specialized Hospital", true), ("مستشفى الأزهر الجامعي (دمياط الجديدة)", "Al-Azhar University Hospital (New Damietta)", true), ("مستشفى كفر سعد المركزي", "Kafr Saad Central Hospital", true), ("رأس البر", "Ras El Bar", false), ("شارع البحر", "Al-Bahr Street", false), ("دمياط الجديدة (الحي الأول والثاني)", "New Damietta (Districts 1 & 2)", false), ("الحي الثالث والرابع (دمياط الجديدة)", "Districts 3 & 4 (New Damietta)", false), ("الحي المتميز والجامعة (دمياط الجديدة)", "Distinguished District & University (New Damietta)", false), ("وسط دمياط", "Downtown Damietta", false), ("فارسكور", "Faraskour", false) },
            new[] { (4, 3, 4), (4, 5, 4), (4, 0, 3), (3, 0, 4), (0, 8, 2), (5, 1, 3), (5, 6, 2), (1, 6, 3), (6, 8, 5), (1, 7, 3), (7, 6, 4), (8, 9, 5), (8, 2, 4), (2, 9, 4) });

        private static readonly Graph alex = Create(
            new[] { ("مستشفى شرق المدينة", "East Alexandria Hospital", true), ("المستشفى الرئيسي الجامعي (الميري)", "Main University Hospital (Al-Miri)", true), ("مستشفى العامرية العام", "Amreya General Hospital", true), ("المنتزه والمعمورة", "Montaza & Maamoura", false), ("سموحة وسيدي جابر", "Smouha & Sidi Gaber", false), ("محطة الرمل", "Mahattet El Raml", false), ("العجمي", "Agami", false) },
            new[] { (3, 0, 4), (0, 4, 4), (4, 5, 4), (4, 1, 3), (5, 1, 3), (1, 6, 6), (6, 2, 5) });

        private static readonly Graph dakahlia = Create(
            new[] { ("مستشفى طلخا المركزي", "Talkha Central Hospital", true), ("مستشفى المنصورة الجامعي", "Mansoura University Hospital", true), ("مستشفى ميت غمر العام", "Mit Ghamr General Hospital", true), ("المنصورة الجديدة", "New Mansoura", false), ("حي الجامعة (المنصورة)", "Mansoura University District", false), ("دكرنس", "Dekernes", false), ("السنبلاوين", "Senbellawein", false) },
            new[] { (0, 3, 7), (0, 1, 3), (1, 4, 2), (4, 5, 5), (5, 6, 4), (1, 6, 5), (6, 2, 5) });

        private static readonly Graph giza = Create(
            new[] { ("مستشفى الشيخ زايد التخصصي", "Sheikh Zayed Specialized Hospital", true), ("مستشفى أم المصريين", "Om El Masryeen Hospital", true), ("مستشفى 6 أكتوبر الجامعي", "6th of October University Hospital", true), ("الشيخ زايد", "Sheikh Zayed", false), ("الدقي والمهندسين", "Dokki & Mohandessin", false), ("6 أكتوبر", "6th of October", false), ("الهرم وفيصل", "Haram & Faisal", false), ("البدرشين", "Badrashin", false) },
            new[] { (0, 3, 3), (3, 4, 6), (3, 5, 4), (4, 1, 4), (5, 2, 3), (5, 6, 5), (1, 6, 3), (6, 7, 7) });

        public static Graph GetCity(string city) => city switch
        {
            "القاهرة" or "Cairo" => cairo,
            "الإسكندرية" or "Alexandria" => alex,
            "الدقهلية" or "Dakahlia" => dakahlia,
            "الجيزة" or "Giza" => giza,
            _ => damietta
        };

        public static string[] GetCityNames() => Graph.Language == "en"
            ? new[] { "Cairo", "Damietta & New Damietta", "Alexandria", "Dakahlia", "Giza" }
            : new[] { "القاهرة", "دمياط ودمياط الجديدة", "الإسكندرية", "الدقهلية", "الجيزة" };
    }
}
