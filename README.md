# rsc_official_portal
This is official portal for rajesh steel concern.

Backend Architecture 
https://app.diagrams.net/#LRSC_Authentication_Design.drawio.html#%7B%22pageId%22%3A%22Zsi60gH1kJAQ_Mg5Sw3A%22%7D



                    ┌──────────────┐
                    │   Event      │
                    │ (Backend)    │
                    └──────┬───────┘
                           │
                   Create Notification
                           │
        ┌──────────────────┴───────────────────┐
        │                                      │
Save to DB (persistent)              Realtime Emit
(Postgres / Prisma)                  (WebSocket)
        │                                      │
        │                           Online Users Only
        │                                      │
 Web Push Queue                       Browser Notification
 (Offline + Online)                   Notification Tab Update
        │
 Service Worker
 (Web Push API)
