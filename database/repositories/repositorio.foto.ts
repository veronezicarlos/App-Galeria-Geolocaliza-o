import { db } from "../db";

export type PhotoType = {
  id?: number;
  title: string;
  image_uri: string;
  latitude: number;
  longitude: number;
  created_at?: string;
};

export default class RepositorioFoto {
  public create(photo: PhotoType) {
    const stmt = db.prepareSync(`
            INSERT INTO photos (
                title,
                image_uri,
                latitude,
                longitude,
                created_at
            )
            VALUES (
                $title,
                $image_uri, 
                $latitude,
                $longitude,
                $created_at
            )
        `);

    try {
      return stmt.executeSync({
        $title: photo.title,
        $image_uri: photo.image_uri,
        $latitude: photo.latitude,
        $longitude: photo.longitude,
        $created_at: new Date().toISOString(),
      });
    } catch (e) {
      throw e;
    } finally {
      stmt.finalizeSync();
    }
  }

  getAll() {
    try {
      return db.getAllSync<{
        id: number;
        title: string;
        image_uri: string;
        latitude: number;
        longitude: number;
        created_at: string;
      }>(`
        SELECT id, title, image_uri, latitude, longitude, created_at
        FROM photos
        ORDER BY created_at DESC
      `);
    } catch {
      return [];
    }
  }

  delete(id: number) {
    const stmt = db.prepareSync(`DELETE FROM photos WHERE id = $id`);
    try {
      return stmt.executeSync({ $id: id });
    } finally {
      stmt.finalizeSync();
    }
  }
}
