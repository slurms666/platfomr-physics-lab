import Link from "next/link";

export default function Home() {
  return (
    <main className="home-page">
      <section className="home-shell">
        <p className="eyebrow">Platform Physics Tweaker</p>
        <h1>Tune platformer movement live. Test it. Save it. Export it.</h1>
        <p className="home-copy">
          A local-first browser lab for shaping controller feel in one shared
          PhysicsProfile. Adjust movement live, run the test course, read the
          metrics, save local presets, and export clean takeaways for your own
          project.
        </p>
        <div className="home-actions">
          <Link className="button" href="/lab">
            Open /lab
          </Link>
          <a className="button button--secondary" href="#feature-overview">
            See what&apos;s included
          </a>
        </div>

        <div className="home-card-grid" id="feature-overview">
          <article className="home-card">
            <h2>Live tuning</h2>
            <p>Adjust movement values and feel the result immediately in the browser lab.</p>
          </article>
          <article className="home-card">
            <h2>Purpose-built course</h2>
            <p>Use runway, gaps, steps, ledges, and air-control spaces to judge movement clearly.</p>
          </article>
          <article className="home-card">
            <h2>Reusable outputs</h2>
            <p>Keep local presets, inspect movement metrics, and export the active configuration cleanly.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
