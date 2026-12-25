/* Portfolio renderer: every piece of content comes from data/portfolio.json */
(() => {
    "use strict";

    // ---------- tiny DOM helpers (text is always set with textContent, never innerHTML) ----------
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => [...document.querySelectorAll(sel)];

    const el = (tag, attrs = {}, ...children) => {
        const node = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs)) {
            if (value === undefined || value === null || value === false || value === "") continue;
            if (key === "class") node.className = value;
            else if (key === "text") node.textContent = value;
            else node.setAttribute(key, value === true ? "" : String(value));
        }
        for (const child of children.flat()) {
            if (child !== null && child !== undefined) node.append(child);
        }
        return node;
    };

    const setText = (id, value) => {
        const node = document.getElementById(id);
        if (node && value !== undefined) node.textContent = value;
    };

    // ---------- date helpers (dates are "YYYY-MM" strings in the JSON) ----------
    const parseYM = (s) => {
        const [y, m] = s.split("-").map(Number);
        return { y, m };
    };
    const today = () => {
        const d = new Date();
        return { y: d.getFullYear(), m: d.getMonth() + 1 };
    };
    const monthsSpan = (start, end) => (end.y - start.y) * 12 + (end.m - start.m) + 1;
    const fmtYM = ({ y, m }) =>
        new Date(y, m - 1, 1).toLocaleString("en-US", { month: "short", year: "numeric" });
    const fmtDuration = (months) => {
        const y = Math.floor(months / 12);
        const m = months % 12;
        return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo${m > 1 ? "s" : ""}`]
            .filter(Boolean)
            .join(" ");
    };
    const jobSpan = (job) => {
        const start = parseYM(job.start);
        const end = job.end ? parseYM(job.end) : today();
        return { start, end, months: monthsSpan(start, end), current: !job.end };
    };

    // ---------- sections ----------
    const applySections = (sections = {}) => {
        for (const node of $$("[data-section]")) {
            const key = node.dataset.section;
            if (sections[key] === false) node.hidden = true;
        }
    };

    const applyTheme = (theme = {}) => {
        const root = document.documentElement.style;
        if (theme.accent) root.setProperty("--accent", theme.accent);
        if (theme.accent2) root.setProperty("--accent2", theme.accent2);
    };

    // ---------- hero ----------
    const typeTitles = (titles = []) => {
        const target = document.getElementById("typed");
        if (!target || titles.length === 0) return;
        let t = 0, c = 0, deleting = false;
        const tick = () => {
            const word = titles[t];
            target.textContent = word.slice(0, c);
            if (!deleting && c < word.length) c++;
            else if (deleting && c > 0) c--;
            else {
                deleting = !deleting;
                if (!deleting) t = (t + 1) % titles.length;
                return setTimeout(tick, deleting ? 1600 : 300);
            }
            setTimeout(tick, deleting ? 45 : 90);
        };
        tick();
    };

    // ---------- experience ----------
    const renderTimeline = (jobs = []) => {
        const timeline = document.getElementById("timeline");
        timeline.replaceChildren(
            ...jobs.map((job) => {
                const span = jobSpan(job);
                const dateText = `${fmtYM(span.start)} – ${span.current ? "Present" : fmtYM(span.end)} · ${fmtDuration(span.months)}`;
                return el("article", { class: "job reveal" },
                    el("div", { class: "job-head" },
                        el("div", {},
                            el("div", { class: "job-role", text: job.role }),
                            el("div", { class: "job-company", text: job.company })
                        ),
                        el("div", { class: "job-date", text: dateText })
                    ),
                    el("div", { class: "job-meta", text: [job.client, job.domain].filter(Boolean).join(" · ") }),
                    el("ul", {}, (job.highlights || []).map((h) => el("li", { text: h }))),
                    el("div", { class: "chips" }, (job.tech || []).map((t) => el("span", { class: "chip", text: t })))
                );
            })
        );
    };

    // ---------- education ----------
    const renderEducation = (items = []) => {
        const box = document.getElementById("education");
        box.replaceChildren(
            ...items.map((e) =>
                el("div", { class: "edu-item" },
                    el("strong", { text: e.degree }),
                    el("span", { text: `${e.school} · ${e.period}${e.score ? " · " + e.score : ""}` })
                )
            )
        );
    };

    // ---------- skills (pie chart + legend) ----------
    const PALETTE = ["#6366f1", "#22d3ee", "#f59e0b", "#10b981", "#ef4444", "#a855f7", "#ec4899", "#84cc16"];

    const renderSkills = (groups = []) => {
        const labels = groups.map((g) => g.name);
        const values = groups.map((g) => g.weight);
        const colors = groups.map((_, i) => PALETTE[i % PALETTE.length]);

        const legend = document.getElementById("legend");
        legend.replaceChildren(
            ...groups.map((g, i) =>
                el("li", {},
                    el("div", { class: "legend-head" },
                        el("span", { class: "legend-dot", style: `background:${colors[i]}` }),
                        el("span", { text: g.name }),
                        el("span", { class: "legend-pct", text: `${g.weight}%` })
                    ),
                    el("div", { class: "chips" }, g.skills.map((s) => el("span", { class: "chip", text: s })))
                )
            )
        );

        const canvas = document.getElementById("skills-pie");
        if (!canvas || typeof Chart === "undefined") return; // chart library blocked: legend still shows
        new Chart(canvas, {
            type: "pie",
            data: {
                labels,
                datasets: [{ data: values, backgroundColor: colors, borderColor: "transparent", borderWidth: 2 }],
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: "bottom", labels: { color: getComputedStyle(document.documentElement).getPropertyValue("--text").trim() || "#e2e8f0" } },
                    tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%` } },
                },
            },
        });
    };

    // ---------- projects ----------
    const renderProjects = (projects = []) => {
        const categories = [...new Set(projects.map((p) => p.category))];
        const labelFor = { fullstack: "Full Stack", backend: "Backend & APIs" };

        const filters = document.getElementById("filters");
        const grid = document.getElementById("project-grid");

        const setFilter = (cat) => {
            $$(".filter-btn").forEach((b) => b.classList.toggle("active", b.dataset.cat === cat));
            $$(".project").forEach((p) => {
                p.hidden = !(cat === "all" || p.dataset.cat === cat);
            });
        };

        filters.replaceChildren(
            el("button", { class: "filter-btn active", "data-cat": "all", text: "All" }),
            ...categories.map((c) => el("button", { class: "filter-btn", "data-cat": c, text: labelFor[c] || c }))
        );
        filters.addEventListener("click", (e) => {
            const btn = e.target.closest(".filter-btn");
            if (btn) setFilter(btn.dataset.cat);
        });

        grid.replaceChildren(
            ...projects.map((p) => {
                let media;
                if (p.video) {
                    media = el("video", { src: p.video, autoplay: true, loop: true, muted: true, playsinline: true, preload: "metadata" });
                } else if (p.image) {
                    media = el("img", { src: p.image, alt: p.title, loading: "lazy" });
                } else {
                    media = el("span", { text: p.title });
                }
                const links = [];
                if (p.liveUrl) links.push(el("a", { href: p.liveUrl, target: "_blank", rel: "noopener", text: "Live demo →" }));
                if (p.repoUrl) links.push(el("a", { href: p.repoUrl, target: "_blank", rel: "noopener", text: "Source code →" }));
                return el("article", { class: "project reveal", "data-cat": p.category },
                    el("div", { class: "project-media" }, media),
                    el("div", { class: "project-body" },
                        el("h3", { text: p.title }),
                        el("p", { text: p.description }),
                        el("div", { class: "chips" }, (p.tech || []).map((t) => el("span", { class: "chip", text: t }))),
                        el("div", { class: "project-links" }, links)
                    )
                );
            })
        );
    };

    // ---------- contact ----------
    const renderContact = (data) => {
        const links = document.getElementById("contact-links");
        links.replaceChildren(
            el("a", { href: `mailto:${data.email}`, text: data.email }),
            el("a", { href: `tel:${data.phone.replace(/\s+/g, "")}`, text: data.phone })
        );
        document.getElementById("social").replaceChildren(
            ...(data.social || []).map((s) => el("a", { href: s.url, target: "_blank", rel: "noopener", text: s.label }))
        );
    };

    // ---------- stats ----------
    const renderStats = (data, years) => {
        const stats = [
            { value: `${years}+`, label: "Years experience" },
            { value: String((data.experience || []).length), label: "Companies" },
            { value: String((data.projects || []).length), label: "Projects" },
        ];
        document.getElementById("stats").replaceChildren(
            ...stats.map((s) => el("li", { class: "stat" }, el("strong", { text: s.value }), el("span", { text: s.label })))
        );
    };

    // ---------- navigation, theme, reveal ----------
    const setupUI = () => {
        const menuBtn = document.getElementById("menu-toggle");
        const navLinks = document.getElementById("nav-links");
        menuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
        $$(".nav-links a").forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

        // Highlight the nav link for the section in view
        const sections = $$("main section[id]");
        const spy = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (!en.isIntersecting) return;
                $$(".nav-links a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`));
            });
        }, { rootMargin: "-45% 0px -50% 0px" });
        sections.forEach((s) => spy.observe(s));

        // Theme toggle, remembered per browser when storage is available
        const root = document.documentElement;
        let saved = null;
        try { saved = localStorage.getItem("theme"); } catch (_) { /* storage blocked */ }
        if (saved) root.dataset.theme = saved;
        document.getElementById("theme-toggle").addEventListener("click", () => {
            root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
            try { localStorage.setItem("theme", root.dataset.theme); } catch (_) { /* storage blocked */ }
        });

        // Scroll reveal
        const reveal = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (en.isIntersecting) {
                    en.target.classList.add("visible");
                    reveal.unobserve(en.target);
                }
            });
        }, { threshold: 0.12 });
        // Items rendered from JSON are observed after render (see below)
        window.__observeReveal = () => $$(".reveal:not(.visible)").forEach((n) => reveal.observe(n));
    };

    // ---------- boot ----------
    const render = (data) => {
        applyTheme(data.theme);
        applySections(data.sections);

        document.title = `${data.name} | ${data.headline}`;
        setText("hero-name", data.name);
        setText("hero-summary", data.summary);
        setText("about-text", data.summary);
        setText("footer-name", data.name);
        setText("year", String(new Date().getFullYear()));
        setText("brand", data.name.split(" ").map((w) => w[0]).join("").slice(0, 2));
        document.getElementById("resume-btn").setAttribute("href", data.resumeUrl);
        document.getElementById("profile-img").setAttribute("src", data.profileImage);
        document.getElementById("profile-img").setAttribute("alt", data.name);

        const years = Math.floor(
            (data.experience || []).reduce((sum, j) => sum + jobSpan(j).months, 0) / 12
        );

        typeTitles(data.titles);
        renderStats(data, years);
        document.getElementById("traits").replaceChildren(
            ...(data.traits || []).map((t) => el("li", { text: t }))
        );
        renderEducation(data.education);
        renderSkills(data.skillGroups);
        renderTimeline(data.experience);
        renderProjects(data.projects);
        renderContact(data);
        window.__observeReveal();
    };

    const showError = (err) => {
        console.error(err);
        const main = document.querySelector("main");
        if (main) main.prepend(el("p", { class: "card", style: "margin:120px auto;max-width:640px", text: "Could not load portfolio data. Serve the site over HTTP (not file://) so data/portfolio.json can load." }));
    };

    setupUI();
    fetch("data/portfolio.json", { cache: "no-cache" })
        .then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
        })
        .then(render)
        .catch(showError);
})();
