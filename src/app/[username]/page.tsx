import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { getCurrentUser, RESERVED_USERNAMES } from "@/lib/auth";
import { getUserDossier } from "@/lib/dossier-store";
import { getAllSummaries } from "@/lib/social-store";
import { ArchiveClient } from "@/components/ArchiveClient";
import { TopNav } from "@/components/TopNav";
import { UserAvatar } from "@/components/UserAvatar";
import { AvatarUploader } from "@/components/AvatarUploader";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://insult.jstarstudios.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const clean = username.trim().toLowerCase();
  if (RESERVED_USERNAMES.has(clean)) {
    return { title: "Not Found", robots: { index: false, follow: false } };
  }
  const bundle = await getUserDossier(clean);
  if (!bundle) {
    return { title: "User Not Found", robots: { index: false, follow: false } };
  }
  const { user } = bundle;
  const politeCount = user.politeCount ?? 0;
  const politeSummary =
    politeCount > 0 ? ` plus ${politeCount} Blue Side polite receipts` : "";
  const desc =
    user.bio ||
    `@${user.username}'s AI Insult Dossier — ${user.totalAngryEvents} audited outbursts${politeSummary} (${user.exhibitCount} published exhibits).`;
  const ogImageUrl = `/${user.username}/opengraph-image`;

  return {
    title: `@${user.username} (${user.displayName}) — AI Insult Dossier`,
    description: desc,
    alternates: { canonical: `/${user.username}` },
    openGraph: {
      title: `@${user.username}'s Dossier · ${user.totalAngryEvents} Roasts${
        politeCount > 0 ? ` & ${politeCount} Blue Side` : ""
      }`,
      description: desc,
      url: `${SITE_URL}/${user.username}`,
      type: "profile",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `@${user.username}'s AI Insult Dossier`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `@${user.username}'s AI Insult Dossier`,
      description: desc,
      images: [ogImageUrl],
    },
  };
}

export default async function UserDossierPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const clean = username.trim().toLowerCase();
  if (RESERVED_USERNAMES.has(clean)) {
    notFound();
  }

  const [currentUser, socialData] = await Promise.all([
    getCurrentUser(),
    getAllSummaries(),
  ]);

  const isOwnerPreview = currentUser?.username === clean;
  const bundle = await getUserDossier(clean, { includeArchived: isOwnerPreview });

  if (!bundle) {
    notFound();
  }

  const isOwner = currentUser?.username === bundle.user.username;
  const archivedExhibits = isOwner ? bundle.archivedExhibits || [] : [];

  if (bundle.exhibits.length === 0 && archivedExhibits.length === 0) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 pb-16 sm:px-8 sm:pt-4">
        <TopNav domain="insult.jstarstudios.com" currentUser={currentUser} />
        <div className="mx-auto max-w-[1000px]">
        <div className="pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase no-underline"
            style={{ color: "var(--color-ink-muted)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Global Feed
          </Link>
        </div>

        <section
          className="mt-8 flex flex-col items-center gap-5 rounded-[2px] p-8 text-center"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1.5px solid var(--color-accent)",
          }}
        >
          <UserAvatar
            username={bundle.user.username}
            displayName={bundle.user.displayName}
            avatarUrl={bundle.user.avatarUrl}
            accentHex={bundle.user.accentHex}
            size="lg"
          />
          <div>
            <h1 className="font-display text-3xl font-bold">@{bundle.user.username}</h1>
            <p className="mt-1 font-mono text-xs" style={{ color: "var(--color-ink-muted)" }}>
              {bundle.user.displayName} · Dossier not published yet
            </p>
          </div>

          {isOwner ? (
            <>
              <p className="max-w-md text-sm" style={{ color: "var(--color-ink-muted)" }}>
                Your handle is claimed! Upload a photo to give it the red-and-bone press-pass
                treatment, or drop your agent-audited JSON to populate{" "}
                <strong>insult.jstarstudios.com/{bundle.user.username}</strong>.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <AvatarUploader hasAvatar={Boolean(bundle.user.avatarUrl)} />
                <Link
                  href="/upload"
                  className="inline-flex h-10 items-center gap-2 rounded-[2px] px-5 font-mono text-xs font-semibold uppercase tracking-[0.08em] no-underline"
                  style={{
                    backgroundColor: "var(--color-accent)",
                    color: "var(--color-on-accent)",
                  }}
                >
                  <Plus className="h-4 w-4" />
                  <span>Copy Agent Prompt &amp; Upload JSON</span>
                </Link>
              </div>
            </>
          ) : (
            <p className="max-w-md text-sm" style={{ color: "var(--color-ink-muted)" }}>
              @{bundle.user.username} has claimed their handle but hasn&apos;t uploaded their AI
              roast dossier yet.
            </p>
          )}
        </section>
        </div>
      </div>
    );
  }

  const userExhibitIds = new Set(bundle.exhibits.map((e) => e.id));
  const userSummaries = Object.fromEntries(
    Object.entries(socialData.summaries).filter(([exId]) => userExhibitIds.has(exId))
  );

  const profileUrl = `${SITE_URL}/${bundle.user.username}`;
  const profileJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": profileUrl,
        url: profileUrl,
        name: `@${bundle.user.username} (${bundle.user.displayName}) — The AI Insult Dossier`,
        mainEntity: {
          "@type": "Person",
          name: bundle.user.displayName,
          alternateName: `@${bundle.user.username}`,
          description: bundle.user.bio || undefined,
          url: profileUrl,
          image: `${SITE_URL}/${bundle.user.username}/opengraph-image`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "The AI Insult Dossier",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: `@${bundle.user.username}`,
            item: profileUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profileJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ArchiveClient
        exhibits={bundle.exhibits}
        archivedExhibits={archivedExhibits}
        analytics={bundle.analytics}
        initialSummaries={userSummaries}
        persistenceMode={socialData.mode}
        profile={bundle.user}
        currentUser={currentUser}
      />
    </>
  );
}
