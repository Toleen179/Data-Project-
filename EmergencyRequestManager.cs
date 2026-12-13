using System;
using System.Collections.Generic;
using System.Linq;

// Represents a single emergency request and holds all patient details
public class EmergencyRequest
{
    public int Id { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string CaseType { get; set; } = string.Empty;
    public int Severity { get; set; }
    public string BloodType { get; set; } = string.Empty;
    public int EstimatedMinutes { get; set; }
    public DateTime Time { get; set; }
    public string Status { get; set; } = string.Empty;
}

// Manages incoming emergency requests in arrival order using a FIFO Queue (Member 2)
public class RequestManager
{
    private Queue<EmergencyRequest> waitingQueue = new Queue<EmergencyRequest>();
    private List<EmergencyRequest> allRequests = new List<EmergencyRequest>(); // أضفنا دي لحفظ كل البلاغات
    private int nextId = 1;

    public EmergencyRequest AddRequest(string name, string location, string caseType, int severity, string bloodType, int estimatedMinutes)
    {
        EmergencyRequest req = new EmergencyRequest();
        req.Id = nextId;
        nextId++;

        req.PatientName = name;
        req.Location = location;
        req.CaseType = caseType;
        req.Severity = severity;
        req.BloodType = bloodType;
        req.EstimatedMinutes = estimatedMinutes;
        req.Time = DateTime.Now;
        req.Status = "Waiting";

        waitingQueue.Enqueue(req);
        allRequests.Add(req); // بنسجل البلاغ هنا كمان عشان نقدر نبحث عنه بالـ Id

        return req;
    }

    public EmergencyRequest? ProcessNext()
    {
        if (waitingQueue.Count == 0)
        {
            return null;
        }

        EmergencyRequest req = waitingQueue.Dequeue();
        req.Status = "Transferred";

        return req;
    }

    public EmergencyRequest[] GetWaiting()
    {
        return waitingQueue.ToArray();
    }

    public int GetWaitingCount()
    {
        return waitingQueue.Count;
    }

    //علشان ملف الكنترولر لما ينادي عليهم يعرف يوصلهم 
    public EmergencyRequest[] GetAll()
    {
        return allRequests.ToArray();
    }

    public EmergencyRequest? SearchById(int id)
    {
        return allRequests.FirstOrDefault(r => r.Id == id);
    }

    public bool MarkEnteredOperatingRoom(int id)
    {
        var req = SearchById(id);
        if (req == null) return false;
        req.Status = "EnteredOR";
        return true;
    }
}﻿
