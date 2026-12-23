import { PART_BOOT_ID, PART_PARAM } from "@/lib/parts";

/**
 * Runs while the page is still loading (inline, before the parts are drawn): if the URL names a part, shows only
 * that one until React takes over (CaseStudyProvider), so a refresh on a tab doesn't flash the first tab or lose
 * its scroll position.
 */
export function PartBoot({ ids }: { ids: string[] }) {
  const js = `(function(){var p=new URLSearchParams(location.search).get(${JSON.stringify(PART_PARAM)});
if(!p||${JSON.stringify(ids)}.indexOf(p)<1)return;var s=document.createElement("style");s.id=${JSON.stringify(PART_BOOT_ID)};
s.textContent='.cs-part{display:none!important}.cs-part[data-part="'+p+'"]{display:block!important}';document.head.appendChild(s)})()`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
