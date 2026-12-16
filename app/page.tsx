import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Credentials from "@/components/Credentials";
import Attachment from "@/components/Attachment";
import Activities from "@/components/Activities";
// Contact section hidden for now; restore this import and <Contact /> below to bring it back.
// import Contact from "@/components/Contact";
import { profile } from "@/lib/profile";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Experience />
        <Projects />
        <Skills />
        <Credentials />
        <Attachment />
        <Activities />
        {/* <Contact /> */}
      </main>
      <footer className="border-t border-white/5 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {profile.name} · Built with Next.js & FastAPI
      </footer>
    </>
  );
}
