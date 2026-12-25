import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { processCsvContent } from "./processor";

describe("processCsvContent", () => {
  it("should process valid CSV rows and calculate the correct balance", () => {
    const csv = [
      "id,description,value,type",
      "1,Client A Payment,2500.00,CREDIT",
      "2,Cloud Server,120.50,DEBIT",
      "3,Consulting,800.00,CREDIT",
    ].join("\n");

    const result = processCsvContent(csv);

    assert.equal(result.validTransactions.length, 3);
    assert.equal(result.errors.length, 0);
    assert.equal(result.summary.totalCredits, 3300);
    assert.equal(result.summary.totalDebits, 120.5);
    assert.equal(result.summary.netBalance, 3179.5);
  });

  it("should capture invalid rows in errors without stopping valid ones", () => {
    const csv = [
      "id,description,value,type",
      "1,Valid Entry,100.00,CREDIT",
      "2,Broken Line,invalid_value,DEBIT",
      "3,Wrong Type,50.00,PIX",
      "4,Valid Exit,30.00,DEBIT",
    ].join("\n");

    const result = processCsvContent(csv);

    assert.equal(result.validTransactions.length, 2);
    assert.equal(result.errors.length, 2);
    assert.equal(result.errors[0]?.line, 3);
    assert.equal(result.errors[1]?.line, 4);
    assert.equal(result.summary.netBalance, 70);
  });

  it("should handle empty lines and return zeroed summary when only header exists", () => {
    const csv = "id,description,value,type\n\n   \n";

    const result = processCsvContent(csv);

    assert.equal(result.validTransactions.length, 0);
    assert.equal(result.errors.length, 0);
    assert.equal(result.summary.netBalance, 0);
  });
});