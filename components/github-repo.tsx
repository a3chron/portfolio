import Link from "next/link";
import { Github } from "@/components/brand-icons";

const GithubRepo = () => {
  return (
    <Link
      title="GitHub Repo"
      className="hidden md:block absolute z-10 right-2 bottom-2 rounded-full bg-ink outline-2 outline-offset-2 outline-transparent hover:outline-ink duration-300 text-mantle p-2"
      href="https://github.com/a3chron/portfolio/"
      target="_blank"
    >
      <Github />
    </Link>
  );
};

export default GithubRepo;
