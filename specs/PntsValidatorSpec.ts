import { Buffers, ResourceResolvers } from "3d-tiles-tools";

import { ValidationContext } from "../src/validation/ValidationContext";
import { PntsValidator } from "../src/tileFormats/PntsValidator";

function buildPnts(featureTableJson: any): Buffer {
  const featureTableJsonBuffer = Buffers.getJsonBufferPadded(featureTableJson, 28);
  const featureTableBinaryBuffer = Buffers.getBufferPadded(
    Buffer.from([0, 0]),
    28 + featureTableJsonBuffer.length
  );
  const byteLength =
    28 + featureTableJsonBuffer.length + featureTableBinaryBuffer.length;
  const header = Buffer.alloc(28);
  header.write("pnts", 0, "ascii");
  header.writeUInt32LE(1, 4);
  header.writeUInt32LE(byteLength, 8);
  header.writeUInt32LE(featureTableJsonBuffer.length, 12);
  header.writeUInt32LE(featureTableBinaryBuffer.length, 16);
  header.writeUInt32LE(0, 20);
  header.writeUInt32LE(0, 24);
  return Buffer.concat([header, featureTableJsonBuffer, featureTableBinaryBuffer]);
}

describe("PntsValidator", function () {
  it("does not crash when the Draco extension has no properties", async function () {
    const input = buildPnts({
      POINTS_LENGTH: 1,
      BATCH_LENGTH: 1,
      BATCH_ID: { byteOffset: 0 },
      extensions: {
        "3DTILES_draco_point_compression": {},
      },
    });
    const resolver = ResourceResolvers.createFileResourceResolver("");
    const context = new ValidationContext(".", resolver);
    const validator = new PntsValidator();
    const result = await validator.validateObject("test.pnts", input, context);
    expect(typeof result).toBe("boolean");
  });
});
