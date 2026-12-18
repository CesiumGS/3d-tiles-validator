// Mostly ported from https://github.com/CesiumGS/3d-tiles-validator/tree/e84202480eb6572383008076150c8e52c99af3c3

import { defaultValue } from "3d-tiles-tools";
import { defined } from "3d-tiles-tools";

import { typeToComponentsLength } from "./utility";
import { componentTypeToByteLength } from "./utility";

/**
 * Checks if the feature table JSON and feature table binary are valid
 *
 * @param featureTableJson - Feature table JSON.
 * @param featureTableBinary - Feature table binary.
 * @param featuresLength - The number of features.
 * @param featureTableSemantics - An object containing semantic information for each feature table property, specific to the tile format.
 * @returns The error messages if validation fails, otherwise an empty array.
 *
 * @internal
 */
function validateFeatureTable(
  featureTableJson: any,
  featureTableBinary: Buffer,
  featuresLength: number,
  featureTableSemantics: any
): string[] {
  const messages: string[] = [];
  const binaryRanges: { name: string; start: number; end: number }[] = [];
  for (const name in featureTableJson) {
    if (Object.prototype.hasOwnProperty.call(featureTableJson, name)) {
      if (name === "extensions" || name === "extras") {
        continue;
      }
      const property = featureTableJson[name];
      const definition = featureTableSemantics[name];
      if (!defined(definition)) {
        messages.push(`Invalid feature table property "${name}".`);
        continue;
      }
      if (hasDracoProperty(featureTableJson, name)) {
        continue;
      }

      const byteOffset = defined(property) ? property.byteOffset : undefined;
      const componentType = defaultValue(
        defined(property) ? property.componentType : undefined,
        definition.componentType
      );
      const componentTypeOptions = definition.componentTypeOptions;
      const type = definition.type;

      const componentsLength = typeToComponentsLength(type);
      const componentByteLength = componentTypeToByteLength(componentType);
      const itemsLength = definition.global ? 1 : featuresLength;

      if (defined(byteOffset)) {
        if (!defined(componentsLength)) {
          messages.push(
            `Feature table binary property "${name}" has invalid type "${type}".`
          );
          continue;
        }

        if (!defined(componentByteLength)) {
          messages.push(
            `Feature table binary property "${name}" has invalid componentType "${componentType}".`
          );
          continue;
        }

        if (
          typeof byteOffset !== "number" ||
          !Number.isInteger(byteOffset) ||
          byteOffset < 0
        ) {
          messages.push(
            `Feature table binary property "${name}" byteOffset must be a non-negative integer.`
          );
          continue;
        }
        if (
          defined(componentTypeOptions) &&
          componentTypeOptions.indexOf(componentType) === -1
        ) {
          messages.push(
            `Feature table binary property "${name}" has invalid componentType "${componentType}".`
          );
          continue;
        }
        if (byteOffset % componentByteLength > 0) {
          messages.push(
            `Feature table binary property "${name}" must be aligned to a ${componentByteLength}-byte boundary.`
          );
          continue;
        }
        const propertyByteLength =
          componentsLength * componentByteLength * itemsLength;
        if (byteOffset + propertyByteLength > featureTableBinary.length) {
          messages.push(
            `Feature table binary property "${name}" exceeds feature table binary byte length.`
          );
          continue;
        }
        if (propertyByteLength > 0) {
          const end = byteOffset + propertyByteLength;
          for (const range of binaryRanges) {
            if (byteOffset < range.end && range.start < end) {
              messages.push(
                `Feature table binary property "${name}" overlaps with "${range.name}".`
              );
            }
          }
          binaryRanges.push({
            name: name,
            start: byteOffset,
            end: end,
          });
        }
      } else if (type === "boolean") {
        if (typeof property !== "boolean") {
          messages.push(`Feature table property "${name}" must be a boolean.`);
        }
      } else {
        if (!defined(componentsLength)) {
          messages.push(
            `Feature table binary property "${name}" has invalid type "${type}".`
          );
          continue;
        }
        const arrayLength = componentsLength * itemsLength;
        if (definition.global && arrayLength === 1) {
          if (typeof property !== "number") {
            messages.push(`Feature table property "${name}" must be a number.`);
          }
        } else {
          if (!Array.isArray(property)) {
            messages.push(`Feature table property "${name}" must be an array.`);
            continue;
          }
          if (property.length !== arrayLength) {
            messages.push(
              `Feature table property "${name}" must be an array of length ${arrayLength}.`
            );
          }
          for (let i = 0; i < property.length; i++) {
            if (typeof property[i] !== "number") {
              messages.push(
                `Feature table property "${name}" array must contain numbers only.`
              );
              break;
            }
          }
        }
      }
    }
  }
  return messages;
}

function hasDracoProperty(
  featureTableJson: any,
  propertyName: string
): boolean {
  const extensions = featureTableJson.extensions;
  if (defined(extensions)) {
    const dracoExtension = extensions["3DTILES_draco_point_compression"];
    if (defined(dracoExtension)) {
      return defined(dracoExtension.properties[propertyName]);
    }
  }
  return false;
}

export { validateFeatureTable };
