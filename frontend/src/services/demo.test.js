import { it, expect } from "vitest";
import { demoRequest } from "./demo";

it("isolates demo data and tracks repairs and part costs", () => {
    const post = (url, data) => demoRequest(url, { method: "POST", body: JSON.stringify(data) });
    const list = demoRequest("/devices");
    list[0].brand = "Changed";
    expect(demoRequest("/devices")[0].brand).toBe("Lenovo");
    const device = post("/devices", { inventoryNumber: "TEST-1" });
    const create = () => post("/service-records", { deviceId: device.id });
    const record = create();
    expect(create).toThrow(/open service/);
    const url = "/service-records/" + record.id;
    expect(post(url + "/parts", { quantity: 2, unitCost: 15 }).totalCost).toBe(30);
    demoRequest(url, { method: "PUT", body: JSON.stringify({ status: "COMPLETED" }) });
    post(url + "/return", { returnedTo: "Demo" });
    expect(demoRequest("/devices/" + device.id).status).toBe("ACTIVE");
});
