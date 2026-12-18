// Mostly ported from https://github.com/CesiumGS/3d-tiles-validator/tree/e84202480eb6572383008076150c8e52c99af3c3
import { defined } from "3d-tiles-tools";

import { typeToComponentsLength } from "./utility";
import { componentTypeToByteLength } from "./utility";

/**
 * Checks if the batch table JSON and batch table binary are valid
 *
 * @param batchTableJson - Batch table JSON.
 * @param batchTableBinary - Batch table binary.
 * @param featuresLength - The number of features.
 * @returns The error messages if validation fails, otherwise an empty array.
 *
 * @internal
 */
function validateBatchTable(
  batchTableJson: any,
  batchTableBinary: Buffer,
  featuresLength: number
): string[] {
  const messages: string[] = [];
  const binaryRanges: { name: string; start: number; end: number }[] = [];
  for (const name in batchTableJson) {
    if (Object.prototype.hasOwnProperty.call(batchTableJson, name)) {
      if (name === "extensions" || name === "extras") {
        continue;
      }
      if (hasDracoProperty(batchTableJson, name)) {
        continue;
      }

      const property = batchTableJson[name];
      const byteOffset = defined(property) ? property.byteOffset : undefined;

      if (defined(byteOffset)) {
        if (
          typeof byteOffset !== "number" ||
          !Number.isInteger(byteOffset) ||
          byteOffset < 0
        ) {
          messages.push(
            `Batch table binary property "${name}" byteOffset must be a non-negative integer.`
          );
          continue;
        }

        const componentType = property.componentType;
        const type = property.type;

        if (!defined(type)) {
          messages.push(
            `Batch table binary property "${name}" must have a type.`
          );
          continue;
        }

        if (!defined(componentType)) {
          messages.push(
            `Batch table binary property "${name}" must have a componentType.`
          );
          continue;
        }

        const componentsLength = typeToComponentsLength(type);
        const componentByteLength = componentTypeToByteLength(componentType);

        if (!defined(componentsLength)) {
          messages.push(
            `Batch table binary property "${name}" has invalid type "${type}".`
          );
          continue;
        }
        if (!defined(componentByteLength)) {
          messages.push(
            `Batch table binary property "${name}" has invalid componentType "${componentType}".`
          );
          continue;
        }
        if (byteOffset % componentByteLength > 0) {
          messages.push(
            `Batch table binary property "${name}" must be aligned to a ${componentByteLength}-byte boundary.`
          );
          continue;
        }
        const propertyByteLength =
          componentsLength * componentByteLength * featuresLength;
        if (byteOffset + propertyByteLength > batchTableBinary.length) {
          messages.push(
            `Batch table binary property "${name}" exceeds batch table binary byte length.`
          );
          continue;
        }
        if (propertyByteLength > 0) {
          const end = byteOffset + propertyByteLength;
          for (const range of binaryRanges) {
            if (byteOffset < range.end && range.start < end) {
              messages.push(
                `Batch table binary property "${name}" overlaps with "${range.name}".`
              );
            }
          }
          binaryRanges.push({
            name: name,
            start: byteOffset,
            end: end,
          });
        }
      } else {
        if (!Array.isArray(property)) {
          messages.push(`Batch table property "${name}" must be an array.`);
          continue;
        }
        if (property.length !== featuresLength) {
          messages.push(
            `Batch table property "${name}" array length must equal features length ${featuresLength}.`
          );
        }
      }
    }
  }
  return messages;
}

function hasDracoProperty(batchTableJson: any, propertyName: string): boolean {
  const extensions = batchTableJson.extensions;
  if (defined(extensions)) {
    const dracoExtension = extensions["3DTILES_draco_point_compression"];
    if (defined(dracoExtension)) {
      return defined(dracoExtension.properties[propertyName]);
    }
  }
  return false;
}

export { validateBatchTable };
