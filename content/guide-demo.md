+++
title = "Near beats far"
description = "Where is the agent working?"
url = "/guide-demo/"
layout = "guide"
# A draft, so the live build never has it. `make perf` and `hugo server -D` do.
# Words here are placeholders or the approved stop 2 figure words only.
draft = true
robotsNoIndex = true
searchHidden = true
stop = "brief"
video_coming = true
ShowPostNavLinks = false
+++

Placeholder text for the main line. Placeholder text for the main line. A link to [a fold-out](#deeper-placeholder-file).

## Placeholder heading

Placeholder text for the main line. Placeholder text for the main line. Placeholder text for the main line.

{{< toggle title="Near beats far" ask="Where is the agent working?" >}}
{{< step label="At the project root" >}}
- **project/**
  - src/
    - legacy/

* Global\
  Placeholder rule: Overridden
* Project\
  indent with 4 spaces: Wins
* Nested\
  indent with tabs: Does not apply

> At the project root, **Project** beats [*Global*](#deeper-placeholder-file): indent with `4 spaces`.
{{< /step >}}
{{< step label="In the src folder" >}}
- project/
  - **src/**
    - legacy/

* Global\
  Placeholder rule: Overridden
* Project\
  indent with 4 spaces: Wins
* Nested\
  indent with tabs: Does not apply

> In the src folder, Project still wins: indent with 4 spaces.
{{< /step >}}
{{< step label="In src/legacy" >}}
- project/
  - src/
    - **legacy/**

* Global\
  Placeholder rule: Overridden
* Project\
  indent with 4 spaces: Overridden
* Nested\
  indent with tabs: Wins

> In src/legacy, the Nested file is closest, so it wins: indent with tabs.
{{< /step >}}
{{< /toggle >}}

{{< stepper title="Near beats far" ask="Where is the agent working?" >}}
{{< step label="At the project root" >}}
> At the project root, Project beats Global: indent with 4 spaces.
{{< /step >}}
{{< step label="In the src folder" >}}
> In the src folder, Project still wins: indent with 4 spaces.
{{< /step >}}
{{< step label="In src/legacy" >}}
> In src/legacy, the Nested file is closest, so it wins: indent with tabs.
{{< /step >}}
{{< /stepper >}}

{{< scrubber title="Near beats far" ask="Where is the agent working?" >}}
{{< step label="At the project root" >}}
> At the project root, Project beats Global: indent with 4 spaces.
{{< /step >}}
{{< step label="In the src folder" >}}
> In the src folder, Project still wins: indent with 4 spaces.
{{< /step >}}
{{< step label="In src/legacy" >}}
> In src/legacy, the Nested file is closest, so it wins: indent with tabs.
{{< /step >}}
{{< /scrubber >}}

{{< pinned >}}
{{< step label="At the project root" still=`- **project/**
  - src/
    - legacy/

* Global: Overridden
* Project: Wins
* Nested: Does not apply` >}}
At the project root, Project beats Global: indent with 4 spaces.
{{< /step >}}
{{< step label="In the src folder" still=`- project/
  - **src/**
    - legacy/

* Global: Overridden
* Project: Wins
* Nested: Does not apply` >}}
In the src folder, Project still wins: indent with 4 spaces.
{{< /step >}}
{{< step label="In src/legacy" still=`- project/
  - src/
    - **legacy/**

* Global: Overridden
* Project: Overridden
* Nested: Wins` >}}
In src/legacy, the Nested file is closest, so it wins: indent with tabs.
{{< /step >}}
{{< /pinned >}}

{{< once title="Near beats far" >}}
- At the project root, Project beats Global: indent with 4 spaces.
- In the src folder, Project still wins: indent with 4 spaces.
- In src/legacy, the Nested file is closest, so it wins: indent with tabs.
{{< /once >}}

{{< sorter title="Placeholder sorter" ask="Tap each one." >}}
{{< job label="Placeholder job one" verdict="safe" >}}
Placeholder reason.
{{< /job >}}
{{< job label="Placeholder job two" verdict="not-yet" >}}
Placeholder reason.
{{< /job >}}
{{< /sorter >}}

{{< switches title="Placeholder switches" ask="Turn one off." >}}
{{< switch label="Placeholder one" >}}
Placeholder line for the first switch off.
{{< /switch >}}
{{< switch label="Placeholder two" >}}
Placeholder line for the second switch off.
{{< /switch >}}
{{< switch label="Placeholder three" >}}
Placeholder line for the third switch off.
{{< /switch >}}
{{< switch label="Placeholder four" >}}
Placeholder line for the fourth switch off.
{{< /switch >}}
{{< all-on >}}
> Placeholder line while all four are on.
{{< /all-on >}}
{{< /switches >}}

{{< stepper title="Placeholder stepper with a switch" >}}
{{< step label="First" >}}
Placeholder text for the first step.
{{< /step >}}
{{< step label="Second" >}}
Placeholder text for the second step.
{{< /step >}}
{{< step label="src/placeholder_very_long_file_name_with_no_spaces.md" >}}
Placeholder text for the third step.
{{< /step >}}
{{< mode >}}
{{< step label="Placeholder on" >}}
> Placeholder line while the switch is on.
{{< /step >}}
{{< step label="Placeholder off" >}}
> Placeholder line while the switch is off.
{{< /step >}}
{{< /mode >}}
{{< /stepper >}}

{{< deeper title="Placeholder file" >}}
Placeholder text inside a fold-out.

```text {class="copy" title="AGENTS.md"}
Placeholder line one
Placeholder line two
```
{{< /deeper >}}

{{< deeper >}}
Placeholder text inside a fold-out with no title.
{{< /deeper >}}

{{< in-your-tool claude="Placeholder text." codex="Placeholder text." cursor="Placeholder text." >}}

{{< try-it >}}
Start with the folder your agent touches most. Add the starter file, fill in three lines, and run your next task there.
{{< /try-it >}}
