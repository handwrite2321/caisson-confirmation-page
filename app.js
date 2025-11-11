(function(){
  const { useMemo, useState, useEffect } = React;

  function useQuery() {
    return useMemo(() => new URLSearchParams(window.location.search), []);
  }

  function pad(n){ return String(n).padStart(2,'0'); }

  function toIcsDate(dateStr, timeStr){
    try {
      const [y,m,d] = (dateStr||"").split("-").map(Number);
      const [hh,mm] = (timeStr||"00:00").split(":").map(Number);
      const dt = new Date(Date.UTC(y,(m||1)-1,d||1,hh||0,mm||0,0));
      return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth()+1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}${pad(dt.getUTCSeconds())}Z`;
    } catch(e){ return ""; }
  }

  function buildIcs({title, description, location, date, time, duration, url}){
    const uid = Date.now() + "@caisson-capital";
    const dtStart = toIcsDate(date, time);
    const mins = parseInt(duration||"30",10);
    let dtEnd = dtStart;
    try {
      const y = parseInt(dtStart.slice(0,4)), mo = parseInt(dtStart.slice(4,6))-1, da = parseInt(dtStart.slice(6,8));
      const hh = parseInt(dtStart.slice(9,11)), mm = parseInt(dtStart.slice(11,13)), ss = parseInt(dtStart.slice(13,15));
      const s = new Date(Date.UTC(y,mo,da,hh,mm,ss));
      const e = new Date(s.getTime() + mins*60000);
      dtEnd = `${e.getUTCFullYear()}${pad(e.getUTCMonth()+1)}${pad(e.getUTCDate())}T${pad(e.getUTCHours())}${pad(e.getUTCMinutes())}${pad(e.getUTCSeconds())}Z`;
    } catch(e){}
    function esc(s){ return (s||"").replace(/\n/g,"\\n"); }
    const body = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Caisson Capital//Calendly Confirmation//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      dtStart ? `DTSTART:${dtStart}` : "",
      dtEnd ? `DTEND:${dtEnd}` : "",
      `SUMMARY:${esc(title)}`,
      location ? `LOCATION:${esc(location)}` : "",
      `DESCRIPTION:${esc(description||"")}${url? "\\n"+url: ""}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].filter(Boolean).join("\r\n");
    return new Blob([body], { type: "text/calendar;charset=utf-8" });
  }

  function App(){
    const q = useQuery();
    const name = q.get("name") || q.get("invitee_full_name") || "Your meeting is booked";
    const email = q.get("email") || q.get("invitee_email") || "";
    const event = q.get("event") || q.get("event_type_name") || "Caisson | Introductory Call";
    const eventStartIso = q.get("event_start_time") || q.get("event_start_time_utc") || "";
    const tz = q.get("tz") || q.get("event_start_time_timezone") || q.get("timezone") || "America/Chicago";
    let date = q.get("date") || "";
    let time = q.get("time") || "";
    if(!date && eventStartIso){
      try{
        const dt = new Date(eventStartIso);
        date = `${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())}`;
        time = `${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
      }catch(e){}
    }
    const duration = q.get("duration") || q.get("event_duration") || "30";
    const location = q.get("location") || "Zoom";
    const meetingUrl = q.get("meeting_url") || q.get("location_join_url") || "";
    const rescheduleUrl = q.get("reschedule_url") || "";
    const notes = q.get("notes") || q.get("a1") || "";
    const logo = q.get("logo") || "";
    const phone = q.get("phone") || "";
    const supportEmail = q.get("email_support") || "info@caissoncapital.io";

    useEffect(()=>{
      if(logo){
        const el = document.getElementById("logo");
        el.innerHTML = `<img src="${logo}" alt="Caisson Capital" style="width:40px;height:40px;object-fit:contain" />`;
      }
    }, [logo]);

    const whenLine = [date, time, tz].filter(Boolean).join(" · ");
    const icsBlob = useMemo(()=> buildIcs({
      title: event,
      description: `Meeting with Caisson Capital${name && name!=="Your meeting is booked" ? " — "+name : ""}`,
      location: meetingUrl || location,
      date, time, duration, url: meetingUrl
    }), [event, name, meetingUrl, location, date, time, duration]);

    function downloadIcs(){
      const url = URL.createObjectURL(icsBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (event.replace(/[^a-z0-9]+/gi, "-").toLowerCase()) + "-" + (date || "event") + ".ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }

    return React.createElement(
      React.Fragment,
      null,
      React.createElement("div", { className: "card", style: { marginTop: 24 } },
        React.createElement("div", { className: "title" },
          React.createElement("div", { className: "avatar" }),
          React.createElement("div", null,
            React.createElement("h1", null, `Thank you${(name && name!=="Your meeting is booked") ? ", " + name : ""}!`),
            React.createElement("p", null, `Your time with Caisson Capital is confirmed. We’ve sent a calendar invite${email ? " to " + email : ""}.`)
          )
        ),
        React.createElement("div", { className: "row", style: { marginTop: 24 } },
          React.createElement("section", { className: "section" },
            React.createElement("h2", null, "EVENT"),
            React.createElement("div", { className: "box" },
              React.createElement("div", { style: { fontSize: 18, fontWeight: 600 } }, event),
              React.createElement("div", { className: "muted", style: { marginTop: 4, fontSize: 14 } }, whenLine || "We’ll email you the date and time."),
              React.createElement("div", { style: { marginTop: 10, fontSize: 14 } },
                React.createElement("div", { className: "label" }, "Where"),
                meetingUrl
                  ? React.createElement("div", null, React.createElement("a", { className: "link", href: meetingUrl }, meetingUrl))
                  : React.createElement("div", null, location)
              ),
              notes
                ? React.createElement("div", { style: { marginTop: 10, fontSize: 14 } },
                    React.createElement("div", { className: "label" }, "Notes"),
                    React.createElement("div", { className: "pre" }, notes)
                  )
                : null
            ),
            React.createElement("div", { className: "btns" },
              React.createElement("button", { className: "btn primary", onClick: downloadIcs }, "Add to Calendar (ICS)"),
              meetingUrl ? React.createElement("a", { className: "btn", href: meetingUrl }, "Join Meeting") : null,
              rescheduleUrl ? React.createElement("a", { className: "btn", href: rescheduleUrl }, "Reschedule") : null
            )
          ),
          React.createElement("section", { className: "section" },
            React.createElement("h2", null, "WHAT TO EXPECT"),
            React.createElement("div", { className: "box", style: { fontSize: 14 } },
              React.createElement("p", null, "We’ll review your objectives and discuss capital optimization options including selective loan sales and synthetic risk transfers."),
              React.createElement("ul", { style: { margin: "8px 0 0 18px" } },
                React.createElement("li", null, "Bring any recent portfolio metrics or questions."),
                React.createElement("li", null, "We’ll outline next steps and a clear timeline.")
              )
            ),
            React.createElement("div", { className: "box", style: { fontSize: 14 } },
              React.createElement("div", { style: { fontWeight: 600 } }, "Need help?"),
              phone ? React.createElement("div", null, "Call: ", React.createElement("a", { className: "link", href: `tel:${phone}` }, phone)) : null,
              React.createElement("div", null, "Email: ", React.createElement("a", { className: "link", href: `mailto:${supportEmail}` }, supportEmail))
            )
          )
        )
      )
    );
  }

  ReactDOM.createRoot(document.getElementById("app")).render(React.createElement(App));
})();