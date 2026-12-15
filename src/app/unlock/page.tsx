import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Shape } from "@/components/Shape";
import { safeNext } from "@/lib/auth";
import { getProject } from "@/lib/content";
import { site } from "@content/site";
import { UnlockForm } from "./UnlockForm";

export const metadata: Metadata = {
  title: "Protected work",
  robots: { index: false, follow: false },
};

export default function UnlockPage({ searchParams }: PageProps<"/unlock">) {
  return (
    <>
      <div className="container">
        <Header active="works" />
      </div>
      <main id="main" className="container unlock">
        <div className="unlock__card">
          <Shape name="tomato" size={56} rotate={-8} />
          <h1 className="t-display-44">This one’s under wraps.</h1>
          <p className="t-body">
            This case study covers work under NDA. Enter the password to read it — or email{" "}
            <a href={`mailto:${site.email}`} className="cs-link">{site.email}</a> and I’ll send it over.
          </p>
          <Suspense fallback={<UnlockForm next="/" />}>
            <NextAware searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function NextAware({ searchParams }: { searchParams: PageProps<"/unlock">["searchParams"] }) {
  const { next } = await searchParams;
  const to = safeNext(next);
  const slug = to.match(/^\/work\/([^/?#]+)/)?.[1];
  const project = slug ? await getProject(slug) : undefined;
  return <UnlockForm next={to} accent={project?.accent} />;
}
