import Link from "next/link";
import StandingsCredit from "@/components/common/StandingsCredit";
import InstallLink from "@/components/install/InstallLink";

export default function SiteFooter() {
  return (
    <footer className="mt-auto flex flex-col items-center gap-1 px-4 py-6 text-xs text-caption">
      <nav className="flex items-center gap-3">
        <Link href="/terms" className="underline">
          이용약관
        </Link>
        <Link href="/privacy" className="font-semibold underline">
          개인정보처리방침
        </Link>
        <InstallLink />
      </nav>
      <p>KBO·구단과 관계없는 팬이 만든 서비스예요.</p>
      <StandingsCredit />
    </footer>
  );
}
