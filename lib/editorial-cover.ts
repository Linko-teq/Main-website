// Keep published rows intact. Only rewrite the verified public cover.
const path = "/blog/covers/seven-checks-structural-model.svg";
const legacy = "https://raw.githubusercontent.com/dehghoon/Main-website/main/public" + path;
export function canonicalCover<T extends {cover_image_url: string | null}>(post: T): T {
  return post.cover_image_url === legacy
    ? {...post, cover_image_url: "https://www.linkoteq.com" + path}
    : post;
}
