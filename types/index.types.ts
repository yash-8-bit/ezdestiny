export type MethodType = "GET" | "POST" | "DELETE" | "PUT" | "PATCH"
export type BodyType = "json" | "formData" | "none"
export type AuthType = "bearerToken" | "basic" | "none"
export type TabsType = "_headers" | "_auth" | "_body" | "_response"


export interface FormDataInputs {
    id: string;
    name: string;
    tick: boolean;
    value: string;
    file: File | null | undefined;
    type: "file" | "text"
}
export interface KeyValuePair {
    id: string;
    tick: boolean;
    key: string,
    value: string
}
export interface AuthValues {
    token: string;
    username: string;
    password: string
}
export interface CustomResponseType {
    data: any;
    headersData?:{
        [key : string]:string;
    };
    type?: "data" | "information" | "error";
    Datatype?: "json" | "text" | "image";
    subtype?: string;
    statusCode?: number;
    totalTime?: number;
}