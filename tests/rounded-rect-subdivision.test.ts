import { expect, test } from "bun:test"
import { shapeToWorldGeometry } from "../src/geometry/shape-conversion.js"
import {
  collectShapeRecords,
  GeometryResolver,
} from "../src/xml/geometry-resolver.js"
import { parseLightBurn } from "../src/xml/parse-lightburn.js"

test("subdivides straight edges of a rounded rectangle to maxSegmentLength", () => {
  const xml =
    '<?xml version="1.0"?><LightBurnProject MirrorX="False" MirrorY="False"><Shape Type="Rect" W="10" H="10" Cr="0.5"><XForm>1 0 0 1 5 5</XForm></Shape></LightBurnProject>'
  const document = parseLightBurn(xml, "rounded-rect.lbrn2")
  const shapes = collectShapeRecords(document.root)
  const geometry = shapeToWorldGeometry(
    shapes[0]!,
    new GeometryResolver(shapes),
    { maxSegmentLength: 0.5, flatnessTolerance: 0.01 },
    { warnings: [], warn: () => undefined },
  )!
  const contourPoints = geometry.contours[0]!.points
  for (let index = 0; index < contourPoints.length; index++) {
    const current = contourPoints[index]!
    const next = contourPoints[(index + 1) % contourPoints.length]!
    expect(
      Math.hypot(next.x - current.x, next.y - current.y),
    ).toBeLessThanOrEqual(0.5 + 1e-9)
  }
})
