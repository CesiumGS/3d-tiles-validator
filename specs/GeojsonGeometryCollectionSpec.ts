import { ResourceResolvers } from "3d-tiles-tools";

import { GeojsonValidator, GeojsonValidationMode } from "../src/tileFormats/GeojsonValidator";
import { ValidationContext } from "../src/validation/ValidationContext";

function createContext(): ValidationContext {
  const resolver = ResourceResolvers.createFileResourceResolver("");
  return new ValidationContext(".", resolver);
}

describe("GeojsonValidator", function () {
  it("rejects null geometries inside a GeometryCollection", async function () {
    const geojson = {
      type: "GeometryCollection",
      geometries: [null],
    };
    const context = createContext();
    const result = await GeojsonValidator.validateGeojsonObject(
      "test.geojson",
      geojson,
      context,
      GeojsonValidationMode.STRICT
    );
    expect(result).toBeFalse();
    const resultIssues = context.getResult();
    expect(resultIssues.length).toBeGreaterThan(0);
    expect(resultIssues.get(0).path).toEqual("test.geojson/geometries[0]");
  });

  it("still allows a Feature with null geometry and properties", async function () {
    const geojson = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: null,
          geometry: null,
        },
      ],
    };
    const context = createContext();
    const result = await GeojsonValidator.validateGeojsonObject(
      "test.geojson",
      geojson,
      context,
      GeojsonValidationMode.CONSUMER
    );
    expect(result).toBeTrue();
  });
});
