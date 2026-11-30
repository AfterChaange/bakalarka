const competitionArchive = [
    { edition: 32, year: 2025, categoryI: 48, categoryII: 43, universities: 29, chairman: 'G. Kós' },
    { edition: 31, year: 2024, categoryI: 51, categoryII: 40, universities: 22, chairman: 'T. Bárta' },
    { edition: 30, year: 2023, categoryI: 38, categoryII: 44, universities: 22, chairman: 'W. Bednorz' },
    { edition: 29, year: 2022, categoryI: 74, categoryII: 77, universities: 38, chairman: 'D. Mitin' },
    { edition: 28, year: 2021, categoryI: 71, categoryII: 79, universities: 35, chairman: 'G. Kós' },
    { edition: 27, year: 2020, categoryI: 69, categoryII: 79, universities: 39, chairman: 'G. Kós' },
    { edition: 26, year: 2019, categoryI: 75, categoryII: 79, universities: 35, chairman: 'G. Kós' },
    { edition: 25, year: 2018, categoryI: 74, categoryII: 75, universities: 38, chairman: 'G. Kós' },
    { edition: 24, year: 2017, categoryI: 84, categoryII: 75, universities: 32, chairman: 'G. Kós' },
    { edition: 23, year: 2016, categoryI: 103, categoryII: 81, universities: 41, chairman: 'D. Mitin' },
    { edition: 22, year: 2015, categoryI: 84, categoryII: 69, universities: 41, chairman: 'G. Kós' },
    { edition: 21, year: 2014, categoryI: 67, categoryII: 80, universities: 36, chairman: 'G. Kós' },
    { edition: 20, year: 2013, categoryI: 84, categoryII: 79, universities: 40, chairman: 'G. Kós' },
    { edition: 19, year: 2012, categoryI: 87, categoryII: 77, universities: 40, chairman: 'J. Wojtaszczyk' },
    { edition: 18, year: 2011, categoryI: 71, categoryII: 68, universities: 30, chairman: 'J. Wojtaszczyk' },
    { edition: 17, year: 2010, categoryI: 71, categoryII: 45, universities: 25, chairman: 'P. Podbrdský' },
    { edition: 16, year: 2009, categoryI: 50, categoryII: 53, universities: 24, chairman: 'G. Kós' },
    { edition: 15, year: 2008, categoryI: 49, categoryII: 42, universities: 24, chairman: 'G. Kós' },
    { edition: 14, year: 2007, categoryI: 59, categoryII: 33, universities: 23, chairman: 'G. Kós' },
    { edition: 13, year: 2006, categoryI: 38, categoryII: 38, universities: 16, chairman: 'G. Kós' },
    { edition: 12, year: 2005, categoryI: 36, categoryII: 31, universities: 14, chairman: 'G. Kós' },
    { edition: 11, year: 2004, categoryI: 32, categoryII: 38, universities: 14, chairman: 'I. Žežula' },
    { edition: 10, year: 2003, categoryI: 29, categoryII: 26, universities: 13, chairman: 'J. Marciszewski' },
    { edition: 9, year: 2002, categoryI: 34, categoryII: 34, universities: 12, chairman: 'J. Hančl' },
    { edition: 8, year: 2001, categoryI: 30, categoryII: 19, universities: 9 },
    { edition: 7, year: 2000, categoryI: 19, categoryII: 14, universities: 8 },
    { edition: 6, year: 1999, categoryI: 20, categoryII: 13, universities: 2 },
    { edition: 5, year: 1998, categoryI: 9, categoryII: 8, universities: 1 },
    { edition: 4, year: 1997, categoryI: 8, categoryII: 3, universities: 1 },
    { edition: 3, year: 1996, categoryI: 12, categoryII: 5, universities: 2 },
    { edition: 2, year: 1995, categoryI: 3, categoryII: 5, universities: 1 },
    { edition: 1, year: 1994, categoryI: 7, categoryII: null, universities: 1 },
];

function InformationPage({ eyebrow, title, intro, children }) {
    return (
        <section className="public-page info-page">
            <header className="subpage-masthead">
                <div className="subpage-masthead-inner page-width">
                    <div className="subpage-title">
                        <p className="eyebrow">{eyebrow}</p>
                        <h1>{title}</h1>
                    </div>
                    <div className="subpage-intro">
                        <p>{intro}</p>
                        <span>University of Ostrava <i /> Faculty of Science</span>
                    </div>
                </div>
            </header>
            <div className="page-width info-page-content">
                <div className="info-page-sections">{children}</div>
            </div>
        </section>
    );
}

function InfoCard({ title, children, className = '' }) {
    return (
        <article className={`paper-card info-page-card ${className}`}>
            <h2>{title}</h2>
            {children}
        </article>
    );
}

export function PreviousProblemsPage() {
    return (
        <InformationPage
            eyebrow="Competition archive · 1994—2025"
            title="Previous Problems"
            intro="Explore the history of the Vojtěch Jarník International Mathematical Competition. The archive records participation in both categories, the number of represented universities, and jury chairmen where listed."
        >
            <div className="info-stat-grid">
                <div className="info-stat"><strong>32</strong><span>editions in the archive</span></div>
                <div className="info-stat"><strong>2</strong><span>competition categories</span></div>
                <div className="info-stat"><strong>1994–2025</strong><span>historical overview</span></div>
            </div>
            <InfoCard title="Competition history" className="archive-card">
                <p className="info-card-lead">In the table, each category has its own competitor count. The university total and jury chairman are listed once for each edition.</p>
                <div className="archive-table-wrap">
                    <table className="archive-table">
                        <thead>
                            <tr>
                                <th scope="col">Edition</th>
                                <th scope="col">Year</th>
                                <th scope="col">Category I</th>
                                <th scope="col">Category II</th>
                                <th scope="col">Universities</th>
                                <th scope="col">Jury chairman</th>
                            </tr>
                        </thead>
                        <tbody>
                            {competitionArchive.map((entry) => (
                                <tr key={entry.edition}>
                                    <th scope="row">{entry.edition}{ordinalSuffix(entry.edition)}</th>
                                    <td>{entry.year}</td>
                                    <td>{entry.categoryI}</td>
                                    <td>{entry.categoryII ?? '—'}</td>
                                    <td>{entry.universities}</td>
                                    <td>{entry.chairman || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="info-footnote">The oldest listed edition has no Category II entry in the published archive. A dash means that the archive did not specify the information.</p>
            </InfoCard>
            <InfoCard title="About the problems">
                <p>Each edition has separate problem sets for Category I and Category II. Traditionally, the jury selects four problems for each category, balancing areas and difficulty. Solutions are assessed by jury members, and the published historical archive presents problems and solutions separately.</p>
                <p>Problem and solution documents are not yet part of this site's local archive.</p>
            </InfoCard>
        </InformationPage>
    );
}

function ordinalSuffix(number) {
    if (number % 100 >= 11 && number % 100 <= 13) return 'th';
    if (number % 10 === 1) return 'st';
    if (number % 10 === 2) return 'nd';
    if (number % 10 === 3) return 'rd';
    return 'th';
}

export function RulesPage() {
    return (
        <InformationPage
            eyebrow="Competition regulations"
            title="Rules"
            intro="The Vojtěch Jarník International Mathematical Competition is held at the University of Ostrava. Its purpose is to keep mathematics alive and increase interest in the subject. The competition is open to university students."
        >
            <InfoCard title="§1 · Participating universities">
                <p>The University of Ostrava, Faculty of Science, organizes the competition in cooperation with universities or their faculties that decide to participate in a given year. In justified cases, interested individuals outside a university may also be accepted. The Faculty of Science coordinates the organization.</p>
            </InfoCard>
            <InfoCard title="§2 · Categories">
                <p>The competition has two categories:</p>
                <ul>
                    <li><strong>Category I:</strong> the student has not attended or completed the third year of university studies in mathematics or a similar field and is under 22 on the day of the competition.</li>
                    <li><strong>Category II:</strong> the student has not completed university studies in mathematics or a similar field and is under 25 on the day of the competition.</li>
                </ul>
            </InfoCard>
            <InfoCard title="§3 · Language">
                <p>English is the official language. Solutions must be written in English; solutions written in another language are not accepted.</p>
            </InfoCard>
            <InfoCard title="§4 · Registration of universities">
                <p>Each participating university nominates students, usually two for each category, and registers the number of nominees on the competition website. The deadline is announced in the call or on the website.</p>
            </InfoCard>
            <InfoCard title="§5 · Registration of students and representatives">
                <p>Each participating university submits the names of its representatives and nominated students through the official registration process by the announced deadline.</p>
            </InfoCard>
            <InfoCard title="§6 · Competition costs">
                <p>Each competitor pays a competition fee by bank transfer according to the information in the announcement. Participation is free for delegates. The organizer does not cover travel or accommodation costs.</p>
            </InfoCard>
            <InfoCard title="§7 · Proposed problems">
                <p>Each participating university should propose mathematical problems, usually one suitable for each category. Problems must be original and unpublished; a problem not selected by the jury cannot be proposed again the following year. Universities must not reveal proposed problems to students before the competition.</p>
                <p>A solution must accompany each proposal. Problems should preferably be written in English using the provided LaTeX template, with each problem in a separate file, and sent to the official competition email by the announced deadline. The author's name is published with the solution if the problem is selected.</p>
            </InfoCard>
            <InfoCard title="§8 · Jury">
                <p>The jury is the competition's highest authority and consists of representatives of participating universities; cooperating interested individuals may also be members. A new jury is established every year.</p>
            </InfoCard>
            <InfoCard title="§9 · Representatives">
                <p>Each participating university should delegate at least one representative to the jury. A representative should be an academic staff member or at least a full-time PhD student. In exceptional justified cases, a university may delegate no representative. If more than one representative is delegated, only one may vote; the others advise.</p>
            </InfoCard>
            <InfoCard title="§10 · Election of the jury chairman">
                <p>Before the competition, jury members nominate candidates and elect a chairman. Voting may be electronic following the organizers' instructions. A candidate receiving more than 50% of votes in the first round is elected. Otherwise, a second round is held between the two candidates with the most votes; a tie is decided by lot.</p>
            </InfoCard>
            <InfoCard title="§11 · Jury voting">
                <p>Jury decisions require a majority vote. The chairman votes; in the event of a tie, the chairman casts the deciding vote.</p>
            </InfoCard>
            <InfoCard title="§12 · Selection of problems">
                <p>The jury studies proposed problems and selects those used in the competition. Traditionally, four problems are selected for each category, and the jury sets the maximum points for each problem, usually 10. Each category's set should be balanced across mathematical areas and difficulty.</p>
            </InfoCard>
            <InfoCard title="§13 · The competition">
                <p>Competitors receive a fixed time to solve their category's problems; traditionally, the competition lasts four hours. Solutions are identified by an assigned competitor number, not by name.</p>
                <p>Books are not allowed, except English dictionaries. Programmable calculators, mobile phones, artificial intelligence, and similar tools are also prohibited.</p>
            </InfoCard>
            <InfoCard title="§14 · Assessment">
                <p>Each competitor's solution is assessed by different jury members at least twice. If the assessors disagree on the points, the jury votes.</p>
            </InfoCard>
            <InfoCard title="§15 · Total score">
                <p>A competitor's total score is the sum of the points earned for the problems.</p>
            </InfoCard>
            <InfoCard title="§16 · Objections">
                <p>After preliminary results are announced, a competitor may raise an objection through any jury member. The jury then reconsiders the solution.</p>
            </InfoCard>
            <InfoCard title="§17 · Official results">
                <p>After objections and reconsiderations are complete, preliminary results become final. Final results are announced at the closing ceremony. In each category, the competitors placed first to fifth receive a certificate signed by a University of Ostrava representative and the jury chairman. Competitors placed first, second, or third also receive a prize.</p>
            </InfoCard>
        </InformationPage>
    );
}

export function UsefulInfoPage() {
    return (
        <InformationPage
            eyebrow="Your visit to Ostrava"
            title="Useful Info"
            intro="The competition takes place at the Faculty of Science, University of Ostrava. Find the venue and practical public-transport directions from both of the city's main railway stations."
        >
            <div className="info-venue-banner">
                <span className="info-venue-icon" aria-hidden="true">⌖</span>
                <div>
                    <p className="eyebrow">Competition venue</p>
                    <h2>Chittussiho 10, Ostrava</h2>
                    <p>The competition is in a different faculty building from the one used in previous years.</p>
                </div>
                <a className="button button-outline" href="https://maps.google.com/?q=Chittussiho+10,+Ostrava" target="_blank" rel="noreferrer">View map <span aria-hidden="true">↗</span></a>
            </div>
            <div className="info-route-grid">
                <InfoCard title="From Ostrava main station">
                    <ol>
                        <li>Take trolleybus 106 or 108.</li>
                        <li>Get off at Revírní bratrská pokladna, after about 15 minutes (the 11th stop on line 106 or 9th on line 108).</li>
                        <li>Walk back towards the roundabout. The yellow faculty building is in front of you.</li>
                    </ol>
                    <p>For the return trip, trolleybuses 106 and 108 also serve the main station. Check the correct stop because each line uses a different one.</p>
                </InfoCard>
                <InfoCard title="From Ostrava-Svinov station">
                    <ol>
                        <li>Walk to the bridge about 300 metres north of the railway station and continue to the tram stop towards the city centre.</li>
                        <li>Take tram 4 or 8 to Náměstí republiky (about 15 minutes, 8 stops).</li>
                        <li>Use the underpass and walk northwest to the trolleybus stop.</li>
                        <li>Take trolleybus 104 to Revírní bratrská pokladna (7 stops).</li>
                    </ol>
                </InfoCard>
            </div>
            <InfoCard title="Tickets and public transport">
                <p>Ostrava public transport uses electronic tickets; paper tickets are not available. You can pay with a contactless debit or credit card at the yellow terminal near the vehicle doors. The menu can be switched to English. Tap the green symbol when boarding and wait for confirmation. Tap again when leaving so the system can calculate the correct fare.</p>
                <p>If you change vehicles, tap the card again when boarding. The total fare for multiple journeys during the day is capped at the price of a 24-hour ticket.</p>
                <p>A prepaid credit ticket is another option. The plastic card can be bought and topped up at ticket machines or public-transport information centres; machines accept cash and cards.</p>
            </InfoCard>
            <InfoCard title="Night services">
                <p>On buses and trolleybuses between 20:00 and 04:00, boarding is through the front door only. Buy or validate your ticket as described above. This rule does not apply to trams.</p>
            </InfoCard>
            <InfoCard title="Plan ahead">
                <p>Check current routes, timetables, fares, and service changes before travelling.</p>
                <div className="info-page-actions">
                    <a href="https://idos.idnes.cz/en/ostrava/spojeni" target="_blank" rel="noreferrer">Search connections <span aria-hidden="true">↗</span></a>
                    <a href="https://www.dpo.cz/travel/index-en.html" target="_blank" rel="noreferrer">Public transport in Ostrava <span aria-hidden="true">↗</span></a>
                    <a href="https://www.visitostrava.eu/en/discover-ostrava/top-10/" target="_blank" rel="noreferrer">Tourist attractions <span aria-hidden="true">↗</span></a>
                </div>
            </InfoCard>
        </InformationPage>
    );
}

export function GdprPage() {
    return (
        <InformationPage
            eyebrow="Privacy and personal data"
            title="GDPR"
            intro="The University of Ostrava provides this information about processing personal data in connection with the Vojtěch Jarník International Mathematical Competition."
        >
            <InfoCard title="1 · Purpose of this information">
                <p>This notice informs data subjects about data processing and protection to meet the University's obligations under the General Data Protection Regulation (GDPR).</p>
            </InfoCard>
            <InfoCard title="2 · General information">
                <p>The University provides general information about data protection publicly. More specific information is available from the relevant University bodies and their departments, centres, sections, and units.</p>
            </InfoCard>
            <InfoCard title="3 · Controller">
                <p>The controller is the University of Ostrava, a public university established by Act No. 314/1991 Coll., ID No. 61988987, with its headquarters at Dvořákova 7, 701 03 Ostrava, Czech Republic.</p>
            </InfoCard>
            <InfoCard title="4 · Controller contact details">
                <ul>
                    <li>Address: Dvořákova 7, 701 03 Ostrava, Czech Republic</li>
                    <li>Data mailbox ID: 37gj9fm</li>
                    <li>Telephone: +420 597 091 111 or +420 553 461 111</li>
                    <li>Email: <a href="mailto:info@osu.cz">info@osu.cz</a>, <a href="mailto:studium@osu.cz">studium@osu.cz</a>, <a href="mailto:podatelna@osu.cz">podatelna@osu.cz</a></li>
                </ul>
            </InfoCard>
            <InfoCard title="5–6 · Data Protection Officer">
                <p>The University has designated Jan Humpolík as its Data Protection Officer. Data subjects may contact the officer about processing and exercising their GDPR rights.</p>
                <ul>
                    <li>Workplace: Legal Department, University of Ostrava</li>
                    <li>Address: Dvořákova 7, 701 03 Ostrava, Czech Republic</li>
                    <li>Data mailbox ID: 37gj9fm</li>
                    <li>Telephone: +420 553 461 042</li>
                    <li>Email: <a href="mailto:gdpr@helpdesk.osu.cz">gdpr@helpdesk.osu.cz</a></li>
                </ul>
            </InfoCard>
            <InfoCard title="7 · Categories of personal data">
                <ul>
                    <li><strong>Identification:</strong> first, middle and last names, maiden name, or former name.</li>
                    <li><strong>Contact:</strong> email address and the name of the person's university or institution.</li>
                    <li><strong>Communication:</strong> IP address and the date and time of online communication.</li>
                    <li><strong>Visual:</strong> photographs and video showing participants and competitors.</li>
                </ul>
            </InfoCard>
            <InfoCard title="8 · Extent of processing">
                <p>The University processes only the personal data necessary for the specified purpose or legitimate interest. Data that are clearly unnecessary, or have become demonstrably unnecessary, are not processed further.</p>
            </InfoCard>
            <InfoCard title="9 · Purposes of processing">
                <p>Processing supports the competition and related activities, particularly planning and organization, applications, fee and prize payments, designing and overseeing rules, and marketing and documentation.</p>
            </InfoCard>
            <InfoCard title="10 · How personal data are processed">
                <h3>Applications</h3>
                <p>Applicants register themselves or through their university using the University's online application system. The application collects the data listed above except visual data. Application data are stored on University of Ostrava servers and are not transferred to other recipients except for the cases described in the recipients section.</p>
                <h3>Payments</h3>
                <p>Identification and contact data are used to administer entry fees and monetary prizes. To meet accounting and tax obligations, related data may be retained for up to 10 years, with access limited to public authorities as described in the notice.</p>
                <h3>Marketing and documentation</h3>
                <p>Photographs and videos may be published on University websites, social networks, and printed materials. Some visual data may also be shared with the Union of Czech Mathematicians and Physicists or partner universities and institutions. Contact data may be used for limited, reasonable sponsor-related email marketing but are not shared with sponsors. Identification data and university affiliation may be published in sections listing winners and former participants.</p>
            </InfoCard>
            <InfoCard title="11 · Data retention">
                <ul>
                    <li><strong>Communication data:</strong> usually no longer than one week and, in exceptional cases, up to 30 days from the start of electronic communication.</li>
                    <li><strong>Accounting and tax documents:</strong> up to 10 years where required by law, including in connection with monetary prizes.</li>
                    <li><strong>Published data:</strong> for as long as the University's websites and social profiles remain available and maintained.</li>
                </ul>
            </InfoCard>
            <InfoCard title="12 · Recipients and third parties">
                <p>Data may be provided to public authorities when necessary to meet legal obligations. Data may also be shared with partner organizations for the limited marketing purposes described above.</p>
            </InfoCard>
            <InfoCard title="13 · Lawfulness of processing">
                <p>The stated legal grounds are the necessity of processing to perform the relationship with competition participants, compliance with legal obligations such as accounting and tax rules, and the University's legitimate interest in holding an academic competition and its related activities.</p>
            </InfoCard>
            <InfoCard title="14 · Legal basis">
                <p>The notice cites Regulation (EU) 2016/679 (GDPR) and Act No. 101/2000 Coll., on the Protection of Personal Data, as amended.</p>
            </InfoCard>
            <InfoCard title="15 · Rights under the GDPR">
                <p>Data subjects may exercise the following rights in relation to their personal data:</p>
                <ul>
                    <li>Access to personal data</li>
                    <li>Rectification</li>
                    <li>Erasure</li>
                    <li>Restriction of processing</li>
                    <li>Data portability</li>
                    <li>Objection to processing</li>
                    <li>Lodging a complaint with a supervisory authority</li>
                </ul>
                <p>To ask a question or exercise these rights, contact the University's Data Protection Officer at <a href="mailto:gdpr@helpdesk.osu.cz">gdpr@helpdesk.osu.cz</a>.</p>
            </InfoCard>
            <p className="info-disclaimer">This page presents the competition privacy notice in a readable format. It is not legal advice.</p>
        </InformationPage>
    );
}
