namespace EmergencyRescueSystem
{
    public class PriorityNode
    {
        public int RequestId { get; set; }
        public int Priority { get; set; } // 1 = High, 2 = Medium, 3 = Low
        public PriorityNode? Next { get; set; }

        public PriorityNode(int requestId, int priority)
        {
            RequestId = requestId;
            Priority = priority;
            Next = null;
        }
    }

    public class EmergencyPriorityQueue
    {
        private PriorityNode? head;

        public bool Enqueue(int requestId, int priority)
        {
            if (priority < 1 || priority > 3) return false;
            var node = new PriorityNode(requestId, priority);

            if (head == null || priority < head.Priority)
            {
                node.Next = head;
                head = node;
                return true;
            }

            var curr = head;
            while (curr.Next != null && curr.Next.Priority <= priority)
                curr = curr.Next;

            node.Next = curr.Next;
            curr.Next = node;
            return true;
        }

        public int? Dequeue()
        {
            if (head == null) return null;
            int id = head.RequestId;
            head = head.Next;
            return id;
        }

        public (int RequestId, int Priority)? Peek() => head == null ? null : (head.RequestId, head.Priority);
        public bool IsEmpty() => head == null;
        public string GetPriorityName(int p) => p switch { 1 => "High", 2 => "Medium", _ => "Low" };

        public List<(int RequestId, int Priority, string PriorityName)> GetAll()
        {
            var list = new List<(int, int, string)>();
            for (var c = head; c != null; c = c.Next)
                list.Add((c.RequestId, c.Priority, GetPriorityName(c.Priority)));
            return list;
        }
    }
}