public class Hospital
{
    public string Name { get; set; } = string.Empty;
    public int Id { get; set; }
    public int AvailableBeds { get; set; }
    public string Location { get; set; } = string.Empty;
    public int LocationNodeId { get; set; }
    public string PhoneNumber { get; set; } = string.Empty;

    public Hospital() { }

    public Hospital(string name, int id, int availableBeds, string location, string phoneNumber, int locationNodeId = 0)
    {
        Name = name;
        Id = id;
        AvailableBeds = Math.Max(0, availableBeds);
        Location = location;
        PhoneNumber = phoneNumber;
        LocationNodeId = locationNodeId;
    }
}

public class Node
{
    public Hospital Data { get; set; }
    public Node? Next { get; set; }

    public Node(Hospital data)
    {
        Data = data;
        Next = null;
    }
}

public class SinglyLinkedList
{
    private Node? head, tail;

    public void AddFirst(Hospital data)
    {
        var node = new Node(data) { Next = head };
        head = node;
        if (tail == null) tail = node;
    }

    public void AddLast(Hospital data)
    {
        var node = new Node(data);
        if (head == null) head = tail = node;
        else { tail!.Next = node; tail = node; }
    }

    public Hospital? Search(int id)
    {
        for (var c = head; c != null; c = c.Next)
            if (c.Data.Id == id) return c.Data;
        return null;
    }

    public bool Update(int id, string name, string location, int beds, string phone, int? nodeId = null)
    {
        var h = Search(id);
        if (h == null) return false;
        h.Name = name; h.Location = location; h.AvailableBeds = Math.Max(0, beds); h.PhoneNumber = phone;
        if (nodeId.HasValue) h.LocationNodeId = nodeId.Value;
        return true;
    }

    public bool Delete(int id)
    {
        if (head == null) return false;
        if (head.Data.Id == id) { head = head.Next; if (head == null) tail = null; return true; }

        for (var c = head; c.Next != null; c = c.Next)
        {
            if (c.Next.Data.Id == id)
            {
                c.Next = c.Next.Next;
                if (c.Next == null) tail = c;
                return true;
            }
        }
        return false;
    }

    public List<Hospital> GetAll()
    {
        var list = new List<Hospital>();
        for (var c = head; c != null; c = c.Next) list.Add(c.Data);
        return list;
    }
}