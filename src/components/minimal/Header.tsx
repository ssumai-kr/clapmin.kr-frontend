import { Github, Linkedin, Mail } from "lucide-react";
import clapminLogo from "../../images/clapminLogo.png";

const links = [
  { label: "GitHub", href: "https://github.com/ssumai-kr", Icon: Github },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/%EC%88%98%EB%AF%BC-%EB%B0%95-7756631a7/",
    Icon: Linkedin,
  },
  { label: "Email", href: "mailto:fhsjdvs@gmail.com", Icon: Mail },
];

export default function Header() {
  return (
    <header className="flex flex-col gap-0.5">
      <div className="flex items-center gap-2.5">
        <img src={clapminLogo} alt="clapmin" className="h-[22px] w-[22px] rounded-[5px]" />
        <h1 className="text-[15px] font-medium tracking-[-0.01em] text-white">Park Sumin</h1>
        {/* Negative margin keeps the icons optically tight to the name while the
            boxes stay large enough to hit on a phone. */}
        <nav aria-label="Profile links" className="-my-2 ml-1 flex items-center">
          {links.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              title={label}
              {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}
              className="flex h-8 w-8 items-center justify-center text-white/40 transition-colors hover:text-white"
            >
              <Icon className="h-[15px] w-[15px]" strokeWidth={1.75} />
            </a>
          ))}
        </nav>
      </div>
      <p className="ml-8 text-[13.5px] text-white/45">Software Engineer</p>
    </header>
  );
}
