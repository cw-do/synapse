export type NavigationIcon =
  | "analytics"
  | "discover"
  | "favorites"
  | "following"
  | "moderation"
  | "playlists"
  | "reviews"
  | "settings"
  | "trending"
  | "upload";

export type NavigationLink = {
  href: string;
  label: string;
  matchPrefix?: string;
  icon?: NavigationIcon;
};

export const topNavLinks: NavigationLink[] = [
  { href: "/discover", label: "Discover", matchPrefix: "/discover" },
  { href: "/papers/paper-alphafold-3", label: "Papers", matchPrefix: "/papers" },
  { href: "/authors/alex-chen", label: "Authors", matchPrefix: "/authors" },
  { href: "/labs/open-materials-discovery-lab", label: "Labs", matchPrefix: "/labs" },
];

export const primarySideNavLinks: NavigationLink[] = [
  { href: "/discover", label: "Home", icon: "discover", matchPrefix: "/discover" },
  { href: "/trending", label: "Trending", icon: "trending", matchPrefix: "/trending" },
  { href: "/following", label: "Following", icon: "following", matchPrefix: "/following" },
  { href: "/favorites", label: "Favorites", icon: "favorites", matchPrefix: "/favorites" },
  { href: "/reviews", label: "Reviews", icon: "reviews", matchPrefix: "/reviews" },
];

export const workspaceSideNavLinks: NavigationLink[] = [
  { href: "/upload", label: "Upload", icon: "upload", matchPrefix: "/upload" },
  { href: "/analytics", label: "Analytics", icon: "analytics", matchPrefix: "/analytics" },
  { href: "/playlists", label: "Playlists", icon: "playlists", matchPrefix: "/playlists" },
  { href: "/settings", label: "Settings", icon: "settings", matchPrefix: "/settings" },
];

export const adminSideNavLinks: NavigationLink[] = [
  { href: "/admin/moderation", label: "Trust & Moderation", icon: "moderation", matchPrefix: "/admin/moderation" },
];
