const venue = 'Chittussiho 10, Ostrava, Czechia';
const mapSearch = encodeURIComponent(venue);

function StationRoute({ station, description, directionsUrl }) {
    return (
        <article className="paper-card maps-route-card">
            <p className="eyebrow">Getting here</p>
            <h2>{station}</h2>
            <p>{description}</p>
            <a href={directionsUrl} target="_blank" rel="noreferrer">
                Plan this route <span aria-hidden="true">↗</span>
            </a>
        </article>
    );
}

export default function Maps() {
    return (
        <section className="public-page maps-page">
            <header className="subpage-masthead">
                <div className="subpage-masthead-inner page-width">
                    <div className="subpage-title">
                        <p className="eyebrow">Your visit to Ostrava</p>
                        <h1>Find your way<br /><em>to VJIMC.</em></h1>
                    </div>
                    <div className="subpage-intro">
                        <p>The competition takes place at the Faculty of Science, University of Ostrava. Use the map and station directions to plan your visit.</p>
                        <span>Chittussiho 10 <i /> Ostrava, Czechia</span>
                    </div>
                </div>
            </header>

            <div className="page-width page-content maps-content">
                <section className="maps-venue-card" aria-labelledby="maps-venue-title">
                    <div className="maps-pin" aria-hidden="true">⌖</div>
                    <div>
                        <p className="eyebrow">Competition venue</p>
                        <h2 id="maps-venue-title">Faculty of Science, University of Ostrava</h2>
                        <p>Chittussiho 10, Ostrava, Czech Republic</p>
                    </div>
                    <a className="button button-outline" href={`https://www.google.com/maps/search/?api=1&query=${mapSearch}`} target="_blank" rel="noreferrer">
                        Open directions <span aria-hidden="true">↗</span>
                    </a>
                </section>

                <div className="maps-layout">
                    <div className="maps-embed">
                        <iframe
                            title="Map showing the VJIMC competition venue at Chittussiho 10, Ostrava"
                            src={`https://maps.google.com/maps?q=${mapSearch}&output=embed`}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            allowFullScreen
                        />
                    </div>
                    <div className="maps-routes">
                        <StationRoute
                            station="Ostrava main station"
                            description="Take trolleybus 106 or 108 to Revírní bratrská pokladna. The ride takes about 15 minutes; the faculty building is beside the roundabout."
                            directionsUrl={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent('Ostrava hlavní nádraží')}&destination=${mapSearch}&travelmode=transit`}
                        />
                        <StationRoute
                            station="Ostrava-Svinov"
                            description="Take tram 4 or 8 to Náměstí republiky, then trolleybus 104 to Revírní bratrská pokladna."
                            directionsUrl={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent('Ostrava-Svinov')}&destination=${mapSearch}&travelmode=transit`}
                        />
                        <p className="maps-note">Public-transport routes and timetables can change. Check current connections before travelling.</p>
                    </div>
                </div>
            </div>
        </section>
    );
}