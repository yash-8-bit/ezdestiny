"use client";

import { MyInput } from "@/components/_ui/myinput";
import { getColorMethod } from "@/components/_ui/utils";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Plus, X } from "lucide-react";
import { ChangeEvent, SubmitEvent, useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import dynamic from "next/dynamic";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import MykeyValurPair from "@/components/_ui/MykeyValurPair";
import {
  AuthType,
  AuthValues,
  BodyType,
  CustomResponseType,
  FormDataInputs,
  KeyValuePair,
  MethodType,
  TabsType,
} from "@/types/index.types";
import { getBulkData, updateBulkData } from "@/lib/db";
import Image from "next/image";

const ReactJson = dynamic(() => import("react-json-view"));

const defaultformdata: FormDataInputs = {
  id: crypto.randomUUID(),
  name: "",
  value: "",
  tick: true,
  type: "text",
  file: null,
};

const defaultheaders: KeyValuePair[] = [
  {
    id: crypto.randomUUID(),
    key: "x-powered-by",
    value: "EzDestiny",
    tick: true,
  },
];

const defaultAuthValues: AuthValues = {
  username: "",
  password: "",
  token: "",
};

const Page = () => {
  const [url, setUrl] = useState<string>("");
  const [tabs, setTabs] = useState<TabsType>("_headers");
  const [res, setRes] = useState<CustomResponseType | null>(null);
  const [bodyType, setBodyType] = useState<BodyType>("none");
  const [json, setJson] = useState<string>("");
  const [customHeaders, setCustomHeaders] =
    useState<KeyValuePair[]>(defaultheaders);
  const [customParams, setCustomParams] = useState<KeyValuePair[]>([]);

  const [formData, setformData] = useState<FormDataInputs[]>([]);
  const [method, setMethod] = useState<MethodType>("GET");
  const [authtype, setAuthType] = useState<AuthType>("none");
  const [authValues, setAuthValues] = useState<AuthValues>(defaultAuthValues);
  const [loading, setLoading] = useState<boolean>(false);
  const [pageLoading, setPageLoading] = useState<boolean>(true);


  async function handleRequest(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      setLoading(true);
      const fd = new FormData();
      customHeaders.forEach((c) => {
        if (c.tick && c.key && c.value)
          fd.append(
            "_customHeaders",
            JSON.stringify({
              key: c.key,
              value: c.value,
            }),
          );
      });
      customParams.forEach((c) => {
        if (c.tick && c.key && c.value)
          fd.append(
            "_customParams",
            JSON.stringify({
              key: c.key,
              value: c.value,
            }),
          );
      });
      if (bodyType === "formData" && method !== "GET")
        formData.forEach((f) => {
          if (f.tick)
            fd.append(
              `formdataValues<!-->${f.name}`,
              f.type === "text" ? f.value : f.file!,
            );
        });
      fd.append("_url", url.split("?")?.[0]);
      fd.append("_method", method);
      fd.append("_bodyType", bodyType);
      if (bodyType === "json" && method !== "GET") fd.append("_json", json);
      fd.append("_authtype", authtype);
      if (authtype != "none")
        fd.append("_authValues", JSON.stringify(authValues));
      const res = await fetch("/api/request", {
        method: "POST",
        body: fd,
      });
      const jsonData = (await res.json()) as CustomResponseType;
      if (jsonData.type === "data") {
        setRes(jsonData);
        setTabs("_response");
      } else {
        if (jsonData.type === "error") {
          toast.error(jsonData.data);
        }
      }
    } catch (_) {
      toast.error("Something Wrong in Our Platform");
    } finally {
      setLoading(false);
    }
  }

  const handleChangeKeyValuePair = async (
    id: string,
    e: ChangeEvent<HTMLInputElement, HTMLInputElement>,

    name: string,
    type: "header" | "params",
  ) => {
    if (type === "header") {
      const newHeaders = customHeaders.map((f) => {
        if (f.id === id) {
          return {
            ...f,
            [name]: e.target.value,
          } as const;
        } else return f;
      });
      setCustomHeaders(newHeaders);
    } else {
      const newParams = customParams.map((f) => {
        if (f.id === id) {
          return {
            ...f,
            [name]: e.target.value,
          } as const;
        } else return f;
      });
      let newUrl = url.split("?")?.[0];
      newParams.forEach((p) => {
        if (p.key || p.value)
          newUrl += newUrl.includes("?")
            ? `&${p.key}=${p.value}`
            : `?${p.key}=${p.value}`;
      });
      setUrl(newUrl);
      setCustomParams(newParams);
    }
  };

  const handleChangeUrl = async (
    e: ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    const newValue = e.target.value.trim();
    const str2 = newValue.split("?")?.[1];

    if (newValue.includes("?") && str2 != "") {
      const params = newValue.split("?")?.[1].split("&");

      const newParam = params
        .map((p) => {
          const [key, value] = p.split("=");
          if (key || value)
            return {
              id: crypto.randomUUID(),
              key: key || "",
              value: value || "",
              tick: true,
            };
        })
        .filter((c) => !!c);

      setCustomParams(newParam);
    }
    if (str2 === "") {
      setCustomParams([]);
    }

    setUrl(newValue);
  };
  const handleChangeValue = async (
    id: string,
    e: ChangeEvent<HTMLInputElement, HTMLInputElement>,
    name: string,
  ) => {
    const newformdata = formData.map((f) => {
      if (f.id === id) {
        if (name === "name" || f.type === "text")
          return {
            ...f,
            [name]: e.target.value,
          } as const;
        return {
          ...f,
          file: e.target.files?.[0],
          [name]: e.target.value,
        } as const;
      } else return f;
    });
    setformData(newformdata);
  };

  const handleDeleteParam = async (id: string) => {
    const newParams = customParams.filter((p) => p.id !== id);
    let newUrl = url.split("?")?.[0];
    newParams.forEach((p) => {
      if (p.tick)
        newUrl += newUrl.includes("?")
          ? `&${p.key}=${p.value}`
          : `?${p.key}=${p.value}`;
    });
    setUrl(newUrl);
    setCustomParams(newParams);
  };
  const handleChangeFileType = async (id: string, checked: boolean) => {
    const newformdata = formData.map((f) => {
      if (f.id === id) {
        return {
          ...f,
          type: checked ? "file" : "text",
          value: "",
          file: null,
        } as const;
      } else return f;
    });
    setformData(newformdata);
  };
  const handleChangeTickType = async (
    id: string,
    checked: boolean,
    type: "formdata" | "header" | "params",
  ) => {
    if (type === "formdata") {
      const newformdata = formData.map((f) => {
        if (f.id === id) {
          return {
            ...f,
            tick: checked,
          } as const;
        } else return f;
      });
      setformData(newformdata);
    } else if (type === "header") {
      const newHeaders = customHeaders.map((f) => {
        if (f.id === id) {
          return {
            ...f,
            tick: checked,
          } as const;
        } else return f;
      });

      setCustomHeaders(newHeaders);
    } else {
      const newParams = customParams.map((f) => {
        if (f.id === id) {
          return {
            ...f,
            tick: checked,
          } as const;
        } else return f;
      });
      var newUrl = url.split("?")?.[0];
      newParams.forEach((p) => {
        if (p.tick && (p.key || p.value))
          newUrl += newUrl.includes("?")
            ? `&${p.key}=${p.value}`
            : `?${p.key}=${p.value}`;
      });
      setUrl(newUrl);
      setCustomParams(newParams);
    }
  };
  async function UpdateAllData() {
    await updateBulkData([
      url,
      customHeaders,
      customParams,
      authtype,
      authValues,
      res,
      method,
      formData.filter((f) => f.type === "text"),
      json,
      bodyType,
    ]);
  }
  useEffect(() => {
    (async () => {
      const data = await getBulkData();
      setUrl(data?.[0] || "");
      setCustomHeaders(data?.[1] || defaultheaders);
      setCustomParams(data?.[2] || []);
      setAuthType(data?.[3] || "none");
      setAuthValues(data?.[4] || defaultAuthValues);
      setRes(data?.[5] || null);
      setMethod(data?.[6] || "GET");
      setformData(data?.[7] || []);
      setJson(data?.[8] || "");
      setBodyType(data?.[9] || "none");
    })();
    setPageLoading(false);
  }, []);
  useEffect(() => {
    const timer = setInterval(async () => {
      await UpdateAllData();
    }, 2000);
    return () => clearInterval(timer);
  }, [
    url,
    customHeaders,
    customParams,
    authtype,
    authValues,
    res,
    tabs,
    method,
    formData,
    json,
    bodyType,
  ]);
  return (
    <TooltipProvider>
      {pageLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <Spinner 
          className="size-8" />
        </div>
      )}
      <div className="m-4">
        <Toaster position="top-center" />
        <form onSubmit={handleRequest}>
          <Field>
            <ButtonGroup>
              <Select
                value={method}
                onValueChange={async (t) => {
                  setMethod(t as MethodType);
                  if (t === "GET") {
                    setBodyType("none");
                  }
                }}
              >
                <SelectTrigger
                  className={cn(
                    " max-w-48",
                    getColorMethod(method),
                    "font-bold text-base",
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Methods</SelectLabel>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="PATCH">PATCH</SelectItem>
                    <SelectItem value="PUT">PUT</SelectItem>
                    <SelectItem value="DELETE">DELETE</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Input
                minLength={10}
                type="url"
                value={url}
                onChange={handleChangeUrl}
                id="input-button-group"
                placeholder="Enter or paste the url"
              />
              <Button disabled={!url || loading} variant="default">
                {loading && <Spinner data-icon="inline-start" />}
                Submit
              </Button>
            </ButtonGroup>
          </Field>
        </form>
        <div className="p-2">
          <Tabs
            value={tabs}
            onValueChange={async (v) => {
              setTabs(v as TabsType);
            }}
          >
            <TabsList>
              <TabsTrigger value="_headers">Headers</TabsTrigger>
              <TabsTrigger value="_params">Params</TabsTrigger>

              <TabsTrigger value="_auth">Auth</TabsTrigger>

              <TabsTrigger value="_body">Body</TabsTrigger>
              <TabsTrigger value="_response">Response</TabsTrigger>
            </TabsList>
            <MykeyValurPair
              value="_headers"
              keyValuePair={customHeaders}
              onDelete={(id) => {
                const newHeaders = customHeaders.filter((p) => p.id !== id);
                setCustomHeaders(newHeaders);
              }}
              setkeyValuePair={setCustomHeaders}
              onCheckBoxChange={({ checkStatus, id }) => {
                handleChangeTickType(id, checkStatus, "header");
              }}
              onChange={({ e, id, name }) => {
                handleChangeKeyValuePair(id, e, name, "header");
              }}
            />
            <MykeyValurPair
              value="_params"
              keyValuePair={customParams}
              onDelete={handleDeleteParam}
              setkeyValuePair={setCustomParams}
              onCheckBoxChange={({ checkStatus, id }) => {
                handleChangeTickType(id, checkStatus, "params");
              }}
              onChange={({ e, id, name }) => {
                handleChangeKeyValuePair(id, e, name, "params");
              }}
            />

            <TabsContent value="_body">
              <RadioGroup
                value={bodyType}
                onValueChange={async (value) => {
                  if (method === "GET") {
                    toast.info("You Cannot Change BodyType in method GET");
                    return;
                  }
                  setBodyType(value as BodyType);
                }}
                className="w-fit flex my-2"
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="none" id="_radionone" />
                  <Label htmlFor="_radionone">None</Label>
                </div>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="json" id="_radiojson" />
                  <Label htmlFor="_radiojson">Json</Label>
                </div>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="formData" id="_radioformdata" />
                  <Label htmlFor="_radioformdata">Form Data</Label>
                </div>
              </RadioGroup>
              {bodyType === "formData" && (
                <>
                  {formData.map((f) => (
                    <div key={f.id} className="flex my-5 gap-2 items-center">
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={f.tick}
                          onCheckedChange={(val) =>
                            handleChangeTickType(f.id, val as any, "formdata")
                          }
                        />
                        <X
                          onClick={async () => {
                            const newformdata = formData.filter(
                              (p) => p.id !== f.id,
                            );
                            setformData(newformdata);
                          }}
                          size={20}
                        />
                      </div>

                      <MyInput
                        disabled={!f.tick}
                        id={`${f.id}-name-formdata`}
                        value={f.name}
                        onChange={(e) => handleChangeValue(f.id, e, "name")}
                        label="Name"
                      />
                      {f.type === "text" ? (
                        <MyInput
                          disabled={!f.tick}
                          id={`${f.id}-value-formdata`}
                          value={f.value}
                          onChange={(e) => handleChangeValue(f.id, e, "value")}
                          className="min-w-60"
                          label="Value"
                          type={"text"}
                        />
                      ) : (
                        <>
                          <label
                            htmlFor={`${f.id}-value-formdata`}
                            className="border-b-gray-400 border pb-1"
                          >
                            {f.value}
                          </label>
                          <MyInput
                            disabled={!f.tick}
                            className={`min-w-60 ${f.value ? "hidden" : ""}`}
                            id={`${f.id}-value-formdata`}
                            onError={() => {}}
                            onChange={(e) =>
                              handleChangeValue(f.id, e, "value")
                            }
                            label="Value"
                            type={"file"}
                          />
                        </>
                      )}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Switch
                            disabled={!f.tick}
                            checked={f.type === "file" ? true : false}
                            onCheckedChange={(flag) =>
                              handleChangeFileType(f.id, flag)
                            }
                            className="rounded-3xl"
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            Switch for {f.type === "file" ? "text" : "file"}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  ))}
                  <Button
                    onClick={() =>
                      setformData((f) => [
                        ...f,
                        {
                          ...defaultformdata,
                          id: crypto.randomUUID(),
                        },
                      ])
                    }
                    className="mt-4"
                    variant="outline"
                    size="sm"
                  >
                    <Plus /> {formData.length === 0 ? "Add" : "Add More"}
                  </Button>
                </>
              )}
              {bodyType === "json" && (
                <Textarea
                  rows={20}
                  value={json}
                  onChange={async (val) => {
                    setJson(val.target.value);
                  }}
                  className="text-base!"
                  placeholder="Type your message here."
                />
              )}
            </TabsContent>
            <TabsContent value="_auth">
              <Select
                value={authtype}
                onValueChange={async (t) => {
                  setAuthType(t as AuthType);
                }}
              >
                <SelectTrigger className={cn("w-full max-w-48")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Auth Types</SelectLabel>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="bearerToken">Bearer Token</SelectItem>
                    <SelectItem value="basic">Basic Auth</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <div className="mt-8">
                {authtype === "bearerToken" && (
                  <Textarea
                    rows={5}
                    value={authValues.token}
                    onChange={async (e) => {
                      const newAuthValues = {
                        ...authValues,
                        token: e.target.value,
                      };
                      setAuthValues(newAuthValues);
                    }}
                    placeholder="Enter Token here"
                  />
                )}
                {authtype === "basic" && (
                  <div className="flex gap-2">
                    <MyInput
                      id={"auth-username"}
                      value={authValues.username}
                      onChange={async (e) => {
                        const newAuthValues = {
                          ...authValues,
                          username: e.target.value,
                        };
                        setAuthValues(newAuthValues);
                      }}
                      label="Username"
                    />
                    <MyInput
                      id={"auth-password"}
                      value={authValues.password}
                      onChange={async (e) => {
                        const newAuthValues = {
                          ...authValues,
                          password: e.target.value,
                        };
                        setAuthValues(newAuthValues);
                      }}
                      label="Password"
                    />
                  </div>
                )}
              </div>
            </TabsContent>
            <TabsContent value="_response">
              <div className="border border-gray-300/30  p-2 ">
                <Tabs defaultValue="resData">
                  <TabsList variant={"line"}>
                    <TabsTrigger value="resData">Response</TabsTrigger>
                    <TabsTrigger value="resHeaders">Headers</TabsTrigger>
                  </TabsList>
                  <TabsContent value="resData">
                    {res && (
                      <div className="grid text-base grid-cols-2 m-2 text">
                        <p>Time - {res?.totalTime?.toFixed(3)} s</p>
                        <p>StatusCode - {res.statusCode}</p>
                      </div>
                    )}
                    <div className="max-h-[70vh] h-[70vh] overflow-auto">
                      {res?.Datatype === "json" && (
                        <ReactJson
                          collapsed
                          name="data"
                          theme="brewer"
                          src={res.data}
                        />
                      )}
                      {res?.Datatype === "image" && (
                        <Image
                          src={res.data}
                          alt="Response Image"
                          width={500}
                          unoptimized
                          height={500}
                          className="w-auto h-auto object-contain"
                        />
                      )}
                      {res?.Datatype === "text" && (
                        <p className="whitespace-normal">{res.data}</p>
                      )}
                      {!res && <p>No Response Right Now</p>}
                    </div>
                  </TabsContent>
                  <TabsContent value="resHeaders">
                    <div className="max-h-[70vh] h-[70vh] overflow-auto">
                      {res?.headersData && (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Key</TableHead>
                              <TableHead>Value</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {Object.keys(res.headersData).map((key, idx) => (
                              <TableRow key={idx}>
                                <TableCell>{key}</TableCell>
                                <TableCell className="whitespace-normal">
                                  {res.headersData && res.headersData[key]}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                      {!res?.headersData && <p>No Headers Right Now</p>}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default Page;
