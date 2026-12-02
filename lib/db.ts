import {
  AuthType,
  AuthValues,
  BodyType,
  CustomResponseType,
  FormDataInputs,
  KeyValuePair,
  MethodType,
} from "@/types/index.types";
import { Dexie, EntityTable } from "dexie";

interface collection {
  id: number;
  data: string;
}

const db = new Dexie("_ezDestiny") as Dexie & {
  collection: EntityTable<collection, "id">;
};

db.version(1).stores({
  collection: "id, data",
});

interface _ {
  url: string;
  authValues: AuthValues;
  authType: AuthType;
  bodyType: BodyType;
  customResponseType: CustomResponseType | null;
  formDataInputs: FormDataInputs[];
  headers: KeyValuePair[];
  params: KeyValuePair[];
  methodType: MethodType;
  json: string;
}

export const updateBulkData = async (updatedData: any[]) => {
  try {
    await db.collection.bulkUpdate(
      updatedData.map((item, _) => ({
        key: _,
        changes: { data: JSON.stringify(item) },
      })),
    );
  } catch (_) {}
};

export const getBulkData = async () => {
  try {
    const allData = await db.collection.toArray();
    if (allData.length === 0) {
      await db.collection.bulkAdd(
        Array(10)
          .fill(null)
          .map((_, i) => ({ id: i, data: JSON.stringify(null) })),
      );
      return Array(10).fill(null);
    }
    return allData.map((item) => {
      const parsedData = JSON.parse(item.data);
      return parsedData;
    });
  } catch (error) {
    return Array(10).fill(null);
  }
};
