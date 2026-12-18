import { ResourceResolvers } from "3d-tiles-tools";

import { PropertiesValidator } from "../src/validation/PropertiesValidator";
import { ValidationContext } from "../src/validation/ValidationContext";

function validateProperties(properties: any) {
  const resourceResolver = ResourceResolvers.createFileResourceResolver("");
  const context = new ValidationContext(".", resourceResolver);
  const result = PropertiesValidator.validateProperties(properties, context);
  return { result, context };
}

describe("PropertiesValidator", function () {
  it("returns true for valid properties", function () {
    const { result, context } = validateProperties({
      id: {
        minimum: 0,
        maximum: 9,
      },
    });
    expect(result).toBeTrue();
    expect(context.getResult().length).toEqual(0);
  });

  it("returns false when the minimum is larger than the maximum", function () {
    const { result, context } = validateProperties({
      id: {
        minimum: 9,
        maximum: 0,
      },
    });
    expect(result).toBeFalse();
    expect(context.getResult().length).toEqual(1);
    expect(context.getResult().get(0).type).toEqual(
      "PROPERTIES_MINIMUM_LARGER_THAN_MAXIMUM"
    );
  });

  it("returns false when a required property is missing", function () {
    const { result, context } = validateProperties({
      id: {
        minimum: 0,
      },
    });
    expect(result).toBeFalse();
    expect(context.getResult().length).toEqual(1);
    expect(context.getResult().get(0).type).toEqual("PROPERTY_MISSING");
  });
});
