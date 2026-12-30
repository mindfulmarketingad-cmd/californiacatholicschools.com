import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { citySurveyHighSchools } from "../src/lib/city-survey";

describe("city federal survey high schools", () => {
  it("provides sourced high school campuses missing from Los Angeles listings", () => {
    const schools = citySurveyHighSchools("los-angeles");
    assert.equal(schools.length, 7);
    assert.ok(schools.some((s) => s.names.includes("Cathedral High School") && s.zip === "90012"));
  });
  it("does not repeat an existing directory school", () => {
    assert.deepEqual(citySurveyHighSchools("stockton"), []);
  });
  it("groups duplicate survey records for the same campus", () => {
    const schools = citySurveyHighSchools("san-mateo");
    assert.equal(schools.length, 1);
    assert.deepEqual([...schools[0].names].sort(), ["Jserra Catholic High School", "Junipero Serra High School"]);
    assert.equal(schools[0].students, null);
  });
});
