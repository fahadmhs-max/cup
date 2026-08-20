/**
 * Logical folders (S3 key prefixes) uploads are organised under. Keeps the
 * bucket tidy and lets us reason about an object's purpose from its key.
 */
export enum UploadFolder {
  RESTAURANTS = 'restaurants',
  OFFERS = 'offers',
  CATEGORIES = 'categories',
  BANNERS = 'banners',
  AVATARS = 'avatars',
  MISC = 'misc',
}
