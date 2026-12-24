import Aria2 from "@baptistecdr/aria2";

class Client extends Aria2 {}

const client = new Client({ host: "localhost" });
export const version: Promise<unknown> = client.call("getVersion");
export const results: Promise<unknown> = client.multicall([["getVersion"]]);
client.addEventListener("notification", () => {});

// @ts-expect-error fails if the package types are missing and Aria2 is "any"
client.doesNotExist();
