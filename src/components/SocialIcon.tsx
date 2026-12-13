import {
  Code2,
  Facebook,
  Figma,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  Terminal,
  Twitter,
  Youtube,
} from "lucide-react";

export const SOCIAL_ICON_OPTIONS = [
  "Linkedin",
  "Github",
  "Figma",
  "Twitter",
  "Instagram",
  "Facebook",
  "Youtube",
  "Globe",
  "Mail",
  "Code2",
  "Terminal",
  "Link2",
] as const;

export function SocialIcon({
  name,
  className = "h-3.5 w-3.5",
}: {
  name: string;
  className?: string;
}) {
  switch (name.toLowerCase()) {
    case "linkedin":
      return <Linkedin className={className} />;
    case "github":
      return <Github className={className} />;
    case "figma":
      return <Figma className={className} />;
    case "twitter":
    case "x":
      return <Twitter className={className} />;
    case "instagram":
      return <Instagram className={className} />;
    case "facebook":
      return <Facebook className={className} />;
    case "youtube":
      return <Youtube className={className} />;
    case "mail":
      return <Mail className={className} />;
    case "code2":
      return <Code2 className={className} />;
    case "terminal":
      return <Terminal className={className} />;
    case "link2":
      return <Link2 className={className} />;
    default:
      return <Globe className={className} />;
  }
}
