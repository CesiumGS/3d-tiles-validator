Test data that serves as a regression test for 
https://github.com/CesiumGS/3d-tiles-validator/issues/365

The overall structure of the tileset that this data belongs to is described in
https://github.com/CesiumGS/3d-tiles-tools/blob/4cc0578bbe7cbfc4a525a87cb3be2ae8e7cabe15/specs/data/implicitToExplicit/implicitMetadata/README.md 

The data here only defines a schema, implicit tiling structure, and a binary
subtree file with tile metadata, where the binary subtree file is invalid: 

Its `tileAvailability.availableCount` is 3, but the corresponding
`tileMetadata` `propertyTable.count` is 2.

