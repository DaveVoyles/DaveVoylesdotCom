#!/usr/bin/env python3
"""Agent scenes stay centred: the CSS rules that once broke their width.

A source check only; the gaps themselves need a browser.
"""

import re
import unittest
from pathlib import Path

CSS = Path(__file__).resolve().parents[2] / "assets" / "css" / "extended"


def rules(name):
    """(enclosing @media queries, selectors, body) for each rule in a file."""
    text = re.sub(r"/\*.*?\*/", "", (CSS / name).read_text(), flags=re.S)
    media, out, head = [], [], ""
    for part in re.split(r"([{};])", text):
        if part == "{":
            if head.strip().startswith("@"):
                media.append(" ".join(head.split()))
            else:
                out.append((tuple(media), [s.strip() for s in head.split(",")], []))
            head, inside = "", not head.strip().startswith("@")
        elif part == "}":
            if out and isinstance(out[-1][2], list):
                out[-1] = (out[-1][0], out[-1][1], "; ".join(out[-1][2]))
            elif media:
                media.pop()
            head = ""
        elif part == ";":
            if out and isinstance(out[-1][2], list):
                out[-1][2].append(" ".join(head.split()))
            head = ""
        else:
            head += part
    return out


class SceneWidthTests(unittest.TestCase):
    def test_guide_scenes_are_not_clamped_below_1024(self):
        # A 100% width kept the root rule's negative start margin: off centre.
        for media, selectors, body in rules("60-guide.css"):
            # A scene's figure is also a .fig-breakout.
            clamps = {".guide .agent-scene", ".guide .fig-breakout"}
            if not media and clamps.intersection(selectors):
                self.assertNotRegex(body, r"(^|; )(max-)?width:")

    def test_rail_posts_keep_scenes_in_the_column_from_1024_to_1439(self):
        # The column is off the page's centre there, so a breakout leaves the screen.
        found = [
            media
            for media, selectors, body in rules("40-reading.css")
            if ".post-shell:not(.post-shell--no-toc) .agent-scene" in selectors
            and "--ds-wide: 100%" in body
        ]
        self.assertEqual(
            found, [("@media (min-width: 1024px)", "@media not all and (min-width: 1440px)")]
        )

    def test_rail_posts_grow_scenes_leftwards_from_1440(self):
        # Centred on the column, a wide scene slides over the contents rail.
        found = [
            media
            for media, selectors, body in rules("40-reading.css")
            if ".post-shell:not(.post-shell--no-toc) .agent-scene" in selectors
            and "margin-inline-start: calc(100% - var(--ds-wide))" in body
        ]
        self.assertEqual(found, [("@media (min-width: 1440px)",)])


if __name__ == "__main__":
    unittest.main()
