import { Validators } from "../src/validation/Validators";

describe("External tileset metadata schema validation", function () {
  it("detects no errors when external classes are defined in root schema", async function () {
    const result = await Validators.validateTilesetFile(
      "specs/data/tilesets/externalTilesetMetadataSchema/valid/tileset.json"
    );
    expect(result.length).toEqual(0);
  });

  it("detects a class defined in external schema but missing from root schema", async function () {
    const result = await Validators.validateTilesetFile(
      "specs/data/tilesets/externalTilesetMetadataSchema/missingClassInRoot/tileset.json"
    );
    expect(result.length).toEqual(1);
    expect(result.get(0).type).toEqual("EXTERNAL_TILESET_VALIDATION_ERROR");
    expect(result.get(0).causes.length).toEqual(1);
    expect(result.get(0).causes[0].type).toEqual("IDENTIFIER_NOT_FOUND");
    expect(result.get(0).causes[0].path).toEqual(
      "external.json/schema/classes/ExternalClass"
    );
  });

  it("detects an external class when root tileset has no schema", async function () {
    const result = await Validators.validateTilesetFile(
      "specs/data/tilesets/externalTilesetMetadataSchema/missingRootSchema/tileset.json"
    );
    expect(result.length).toEqual(1);
    expect(result.get(0).type).toEqual("EXTERNAL_TILESET_VALIDATION_ERROR");
    expect(result.get(0).causes.length).toEqual(1);
    expect(result.get(0).causes[0].type).toEqual("IDENTIFIER_NOT_FOUND");
  });
});
