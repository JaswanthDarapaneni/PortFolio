(() => {
    const resumeUrl = "https://docs.google.com/document/d/1C_5wWj-XWYDz1LfO5aElRuR5byZkgkwY/edit?usp=sharing&ouid=109755978208795825725&rtpof=true&sd=true";
    document.getElementById("downloadLink").setAttribute("href", resumeUrl);

    const MONTHS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
                     Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };

    // Parse "Mon-YYYY" into [year, month]
    const parseMonth = (text) => {
        const [mon, year] = text.trim().split("-");
        return [parseInt(year, 10), MONTHS[mon]];
    };

    // Read each job's date range from the Experience section, e.g. "Dec-2025 - Present"
    const now = new Date();
    const today = [now.getFullYear(), now.getMonth() + 1];

    const ranges = [...document.querySelectorAll("#tab-1 p.text-primary")].map((p) => {
        const [startText, endText] = p.textContent.split(" - ");
        const start = parseMonth(startText);
        const end = /present/i.test(endText) ? today : parseMonth(endText);
        return [start, end];
    });

    // Sum the months of each job (inclusive of start and end month)
    const totalMonths = ranges.reduce((sum, [[sy, sm], [ey, em]]) => {
        return sum + (ey - sy) * 12 + (em - sm) + 1;
    }, 0);

    const years = Math.floor(totalMonths / 12);
    document.getElementById("experienceYears").innerText = years + " Years";
})();
