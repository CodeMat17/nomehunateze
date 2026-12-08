/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as accounts from "../accounts.js";
import type * as auth from "../auth.js";
import type * as dashboard from "../dashboard.js";
import type * as entries from "../entries.js";
import type * as fixAmukabiName from "../fixAmukabiName.js";
import type * as http from "../http.js";
import type * as lib_authz from "../lib/authz.js";
import type * as lib_content from "../lib/content.js";
import type * as lib_email from "../lib/email.js";
import type * as lib_photos from "../lib/photos.js";
import type * as lib_seedPosts from "../lib/seedPosts.js";
import type * as lib_slug from "../lib/slug.js";
import type * as lib_url from "../lib/url.js";
import type * as lib_validators from "../lib/validators.js";
import type * as media from "../media.js";
import type * as pages from "../pages.js";
import type * as posts from "../posts.js";
import type * as public_ from "../public.js";
import type * as seed from "../seed.js";
import type * as settings from "../settings.js";
import type * as staff from "../staff.js";
import type * as villages from "../villages.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  accounts: typeof accounts;
  auth: typeof auth;
  dashboard: typeof dashboard;
  entries: typeof entries;
  fixAmukabiName: typeof fixAmukabiName;
  http: typeof http;
  "lib/authz": typeof lib_authz;
  "lib/content": typeof lib_content;
  "lib/email": typeof lib_email;
  "lib/photos": typeof lib_photos;
  "lib/seedPosts": typeof lib_seedPosts;
  "lib/slug": typeof lib_slug;
  "lib/url": typeof lib_url;
  "lib/validators": typeof lib_validators;
  media: typeof media;
  pages: typeof pages;
  posts: typeof posts;
  public: typeof public_;
  seed: typeof seed;
  settings: typeof settings;
  staff: typeof staff;
  villages: typeof villages;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
};
