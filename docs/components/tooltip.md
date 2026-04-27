# Tooltip Documentation

Displays supplementary information when users hover over or interact with an element.

This is a documentation section that potentially contains examples, demos, and other useful information related to a specific part of Bits UI. When helping users with this documentation, you can ignore the classnames applied to the demos unless they are relevant to the user's issue.

Copy Page

### [Epicenter](https://github.com/EpicenterHQ/epicenter)

[Open source, local first apps](https://github.com/EpicenterHQ/epicenter)

[Special Sponsor](https://github.com/EpicenterHQ/epicenter)

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  import MagicWand from "phosphor-svelte/lib/MagicWand";
</script>
<Tooltip.Provider>
  <Tooltip.Root delayDuration={200}>
    <Tooltip.Trigger
      class="border-border-input bg-background-alt shadow-btn ring-dark ring-offset-background
		hover:bg-muted focus-visible:ring-dark focus-visible:ring-offset-background focus-visible:outline-hidden inline-flex size-10 items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      <MagicWand class="size-5" />
    </Tooltip.Trigger>
    <Tooltip.Content
      sideOffset={8}
      class="animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--bits-tooltip-content-transform-origin)"
    >
      <div
        class="rounded-input border-dark-10 bg-background shadow-popover outline-hidden z-0 flex items-center justify-center border p-3 text-sm font-medium"
      >
        Make some magic!
      </div>
    </Tooltip.Content>
  </Tooltip.Root>
</Tooltip.Provider>
```

## Structure

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
</script>
<Tooltip.Provider>
  <Tooltip.Root>
    <Tooltip.Trigger />
    <Tooltip.Portal>
      <Tooltip.Content>
        <Tooltip.Arrow />
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
</Tooltip.Provider>
```

## Provider Component

The `Tooltip.Provider` component is required to be an ancestor of the `Tooltip.Root` component. It provides shared state for the tooltip components used within it. You can set a single `delayDuration` or `disableHoverableContent` prop on the provider component to apply to all the tooltip components within it.

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
</script>
<Tooltip.Provider delayDuration={0} disableHoverableContent={true}>
  <!-- Will have a delayDuration of 0 and disableHoverableContent of true -->
  <Tooltip.Root>
    <Tooltip.Trigger />
    <Tooltip.Portal>
      <Tooltip.Content>
        <Tooltip.Arrow />
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
  <!-- Will have a delayDuration of 0 and disableHoverableContent of true -->
  <Tooltip.Root>
    <Tooltip.Trigger />
    <Tooltip.Portal>
      <Tooltip.Content>
        <Tooltip.Arrow />
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
</Tooltip.Provider>
```

It also ensures that only a single tooltip within the same provider can be open at a time. It's recommended to wrap your root layout content with the provider component, setting your sensible default props there.

+layout.svelte

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  let { children } = $props();
</script>
<Tooltip.Provider>
  {@render children()}
</Tooltip.Provider>
```

## Managing Open State

This section covers how to manage the `open` state of the component.

### Two-Way Binding

Use `bind:open` for simple, automatic state synchronization:

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  let isOpen = $state(false);
</script>
<button onclick={() => (isOpen = true)}>Open Tooltip</button>
<Tooltip.Root bind:open={isOpen}>
  <!-- ... -->
</Tooltip.Root>
```

### Fully Controlled

Use a [Function Binding](https://svelte.dev/docs/svelte/bind#Function-bindings) for complete control over the state's reads and writes.

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  let myOpen = $state(false);
  function getOpen() {
    return myOpen;
  }
  function setOpen(newOpen: boolean) {
    myOpen = newOpen;
  }
</script>
<Tooltip.Root bind:open={getOpen, setOpen}>
  <!-- ... -->
</Tooltip.Root>
```

## Tether

`tether` is a shared connection object that lets `Tooltip.Trigger` and `Tooltip.Root` communicate even when they are not in the same component subtree.

Without a tether, each root/trigger pair is local, which makes detached layouts harder (for example, a toolbar trigger rendered in one place and tooltip content rendered elsewhere). A tether solves that by giving both sides shared state for the active trigger, open/close behavior, and trigger payload, so you can build singleton-style tooltip patterns without duplicating tooltip content instances.

`tether` is inspired by [Base UI](https://base-ui.com/react/components/tooltip#detached-triggers)'s `handle` concept.

### Detached Triggers

Use a shared tether when action controls and the tooltip root are not colocated (for example, a dashboard with toolbar actions in different regions):

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  const actionsTether = Tooltip.createTether<{
    label: string;
    description: string;
    shortcut: string;
  }>();
</script>
<Tooltip.Trigger
  tether={actionsTether}
  payload={{
    label: "Sync now",
    description:
      "Refreshes every connected source and recalculates all metrics.",
    shortcut: "S",
  }}
>
  Sync now
</Tooltip.Trigger>
<Tooltip.Root tether={actionsTether}>
  {#snippet children({ payload })}
    <Tooltip.Portal>
      <Tooltip.Content>
        <p>{payload?.label}</p>
        <p>{payload?.description}</p>
        <kbd>{payload?.shortcut}</kbd>
      </Tooltip.Content>
    </Tooltip.Portal>
  {/snippet}
</Tooltip.Root>
```

Expand Code

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  type ActionTooltipPayload = {
    label: string;
    description: string;
    shortcut: string;
  };
  const actionsTether = Tooltip.createTether<ActionTooltipPayload>();
</script>
<Tooltip.Provider delayDuration={200}>
  <div class="mx-auto grid w-full max-w-[760px] gap-2 sm:grid-cols-2">
    <div
      class="rounded-10px border-border bg-background-alt shadow-mini flex items-center justify-between border p-3"
    >
      <div>
        <p class="text-sm font-semibold">Data sources</p>
        <p class="text-foreground/60 mt-0.5 text-xs">
          Pull live data from connected integrations
        </p>
      </div>
      <Tooltip.Trigger
        tether={actionsTether}
        payload={{
          label: "Sync now",
          description:
            "Refreshes every connected source and recalculates all metrics.",
          shortcut: "S"
        }}
        class="rounded-9px bg-background text-foreground/80 ring-dark ring-offset-background shadow-mini hover:bg-muted focus-visible:ring-dark focus-visible:ring-offset-background focus-visible:outline-hidden active:bg-dark-10 inline-flex h-8 shrink-0 items-center justify-center px-3 text-xs font-medium transition-all focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]"
      >
        Sync now
      </Tooltip.Trigger>
    </div>
    <div
      class="rounded-10px border-border bg-background-alt shadow-mini flex items-center justify-between border p-3"
    >
      <div>
        <p class="text-sm font-semibold">Sharing</p>
        <p class="text-foreground/60 mt-0.5 text-xs">
          Share a live view with your team
        </p>
      </div>
      <Tooltip.Trigger
        tether={actionsTether}
        payload={{
          label: "Copy share link",
          description:
            "Creates a read-only link with the current filter and date range.",
          shortcut: "L"
        }}
        class="rounded-9px bg-background text-foreground/80 ring-dark ring-offset-background shadow-mini hover:bg-muted focus-visible:ring-dark focus-visible:ring-offset-background focus-visible:outline-hidden active:bg-dark-10 inline-flex h-8 shrink-0 items-center justify-center px-3 text-xs font-medium transition-all focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]"
      >
        Copy link
      </Tooltip.Trigger>
    </div>
    <div
      class="rounded-10px border-border bg-background-alt shadow-mini flex items-center justify-between border p-3 sm:col-span-2"
    >
      <div>
        <p class="text-sm font-semibold">Automation</p>
        <p class="text-foreground/60 mt-0.5 text-xs">
          Send recurring summaries to your team
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Tooltip.Trigger
          tether={actionsTether}
          payload={{
            label: "Schedule digest",
            description:
              "Sends this dashboard summary to your team every Monday at 9:00 AM.",
            shortcut: "D"
          }}
          class="rounded-9px bg-background text-foreground/80 ring-dark ring-offset-background shadow-mini hover:bg-muted focus-visible:ring-dark focus-visible:ring-offset-background focus-visible:outline-hidden active:bg-dark-10 inline-flex h-8 shrink-0 items-center justify-center px-3 text-xs font-medium transition-all focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]"
        >
          Schedule digest
        </Tooltip.Trigger>
        <Tooltip.Trigger
          tether={actionsTether}
          payload={{
            label: "Pause digest",
            description:
              "Stops all scheduled sends while keeping existing recipients intact.",
            shortcut: "P"
          }}
          class="rounded-9px bg-background text-foreground/80 ring-dark ring-offset-background shadow-mini hover:bg-muted focus-visible:ring-dark focus-visible:ring-offset-background focus-visible:outline-hidden active:bg-dark-10 inline-flex h-8 shrink-0 items-center justify-center px-3 text-xs font-medium transition-all focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]"
        >
          Pause digest
        </Tooltip.Trigger>
      </div>
    </div>
  </div>
  <Tooltip.Root tether={actionsTether}>
    {#snippet children({ payload })}
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={8}
          class="data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--bits-tooltip-content-transform-origin)"
        >
          <div
            class="rounded-input border-dark-10 bg-background shadow-popover outline-hidden z-0 w-[280px] border p-3"
          >
            <div class="flex items-center justify-between gap-2">
              <p class="text-sm font-semibold">{payload?.label ?? "Action"}</p>
              <kbd
                class="border-dark-10 text-foreground/65 bg-background-alt rounded-[4px] border px-1.5 py-0.5 font-mono text-[11px]"
              >
                {payload?.shortcut ?? "?"}
              </kbd>
            </div>
            <p class="text-foreground/70 mt-1 text-xs leading-relaxed">
              {payload?.description ??
                "Hover a detached action button to see what it does."}
            </p>
          </div>
        </Tooltip.Content>
      </Tooltip.Portal>
    {/snippet}
  </Tooltip.Root>
</Tooltip.Provider>
```

### Singleton Tooltip with Payload

A single tooltip can be reused by multiple triggers. The active trigger payload is available from `Tooltip.Root` snippet props:

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  const boardTether = Tooltip.createTether<{
    name: string;
    description: string;
  }>();
</script>
<Tooltip.Root tether={boardTether}>
  {#snippet children({ payload })}
    <Tooltip.Trigger
      tether={boardTether}
      payload={{
        name: "Blocked",
        description: "Waiting on an external dependency.",
      }}
    >
      Blocked
    </Tooltip.Trigger>
    <Tooltip.Trigger
      tether={boardTether}
      payload={{
        name: "Done",
        description: "Ready for release notes and QA sign-off.",
      }}
    >
      Done
    </Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Content>
        <p>{payload?.name}</p>
        <p>{payload?.description}</p>
      </Tooltip.Content>
    </Tooltip.Portal>
  {/snippet}
</Tooltip.Root>
```

Expand Code

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  type ColumnPayload = {
    name: string;
    description: string;
  };
  const boardTether = Tooltip.createTether<ColumnPayload>();
  const columns = [
    {
      id: "backlog",
      label: "Backlog",
      payload: {
        name: "Backlog",
        description:
          "Unstarted ideas and tasks waiting to be scoped and prioritized."
      }
    },
    {
      id: "in-progress",
      label: "In Progress",
      payload: {
        name: "In Progress",
        description: "Active work with an assignee and an expected ship date."
      }
    },
    {
      id: "blocked",
      label: "Blocked",
      payload: {
        name: "Blocked",
        description:
          "Work that cannot move until an external dependency is resolved."
      }
    },
    {
      id: "done",
      label: "Done",
      payload: {
        name: "Done",
        description: "Completed tasks ready for release notes and QA sign-off."
      }
    }
  ];
</script>
<Tooltip.Provider delayDuration={200} skipDelayDuration={600}>
  <Tooltip.Root tether={boardTether}>
    {#snippet children({ payload })}
      <div
        class="rounded-10px border-border bg-background-alt shadow-mini flex flex-wrap items-center gap-1 border p-1"
      >
        {#each columns as column (column.id)}
          <Tooltip.Trigger
            tether={boardTether}
            payload={column.payload}
            class="rounded-9px text-foreground/80 hover:bg-muted data-[state=open]:bg-muted inline-flex h-9 items-center px-3 text-sm font-medium transition-colors"
          >
            {column.label}
          </Tooltip.Trigger>
        {/each}
      </div>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={8}
          class="data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--bits-tooltip-content-transform-origin)"
        >
          <div
            class="rounded-input border-dark-10 bg-background shadow-popover outline-hidden z-0 w-[280px] border p-3"
          >
            <p class="text-sm font-semibold">{payload?.name ?? "Column"}</p>
            <p class="text-foreground/70 mt-1 text-xs leading-relaxed">
              {payload?.description ??
                "Hover a column to see team workflow guidance."}
            </p>
          </div>
        </Tooltip.Content>
      </Tooltip.Portal>
    {/snippet}
  </Tooltip.Root>
</Tooltip.Provider>
```

### Controlled Active Trigger

In controlled mode, bind both `open` and `triggerId` to open a specific trigger programmatically (useful for guided onboarding flows):

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  const setupTether = Tooltip.createTether<{
    title: string;
    description: string;
  }>();
  let open = $state(false);
  let triggerId = $state<string | null>(null);
</script>
<button
  onclick={() => {
    triggerId = "setup-members";
    open = true;
  }}
>
  Show members tip
</button>
<Tooltip.Root tether={setupTether} bind:open bind:triggerId>
  <!-- ... -->
</Tooltip.Root>
```

Expand Code

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  import CursorClick from "phosphor-svelte/lib/CursorClick";
  type StepPayload = {
    title: string;
    description: string;
  };
  const setupTether = Tooltip.createTether<StepPayload>();
  let open = $state(false);
  let triggerId = $state<string | null>(null);
  function openStep(id: string) {
    triggerId = id;
    open = true;
  }
</script>
<Tooltip.Provider delayDuration={200}>
  <div class="flex w-full flex-col items-center gap-3">
    <div
      class="rounded-10px border-border bg-background-alt shadow-mini inline-flex w-fit items-center border p-1"
    >
      <Tooltip.Trigger
        id="setup-project"
        tether={setupTether}
        payload={{
          title: "Create project",
          description:
            "Projects keep workflows, environments, and permissions scoped to one team."
        }}
        class="rounded-9px text-foreground/80 hover:bg-muted inline-flex h-9 items-center px-3 text-sm font-medium"
      >
        Project
      </Tooltip.Trigger>
      <Tooltip.Trigger
        id="setup-members"
        tether={setupTether}
        payload={{
          title: "Invite members",
          description:
            "Add collaborators now so every task gets ownership from day one."
        }}
        class="rounded-9px text-foreground/80 hover:bg-muted inline-flex h-9 items-center px-3 text-sm font-medium"
      >
        Members
      </Tooltip.Trigger>
      <Tooltip.Trigger
        id="setup-deploy"
        tether={setupTether}
        payload={{
          title: "Configure deploy",
          description:
            "Connect a repository and pick a production branch for one-click releases."
        }}
        class="rounded-9px text-foreground/80 hover:bg-muted inline-flex h-9 items-center px-3 text-sm font-medium"
      >
        Deploy
      </Tooltip.Trigger>
    </div>
    <div class="flex w-full max-w-xs items-center gap-3">
      <div class="bg-border h-px flex-1"></div>
      <span
        class="text-foreground/35 text-[10px] font-medium uppercase tracking-widest"
        >open directly</span
      >
      <div class="bg-border h-px flex-1"></div>
    </div>
    <div class="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        class="border-border bg-background-alt shadow-mini hover:bg-muted focus-visible:ring-dark focus-visible:ring-offset-background focus-visible:outline-hidden group inline-flex h-8 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]"
        onclick={() => openStep("setup-members")}
      >
        <CursorClick
          class="text-foreground/40 group-hover:text-foreground/60 size-3.5 transition-colors"
        />
        <span
          class="text-foreground/65 group-hover:text-foreground/80 transition-colors"
          >Members</span
        >
      </button>
      <button
        type="button"
        class="border-border bg-background-alt shadow-mini hover:bg-muted focus-visible:ring-dark focus-visible:ring-offset-background focus-visible:outline-hidden group inline-flex h-8 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]"
        onclick={() => openStep("setup-deploy")}
      >
        <CursorClick
          class="text-foreground/40 group-hover:text-foreground/60 size-3.5 transition-colors"
        />
        <span
          class="text-foreground/65 group-hover:text-foreground/80 transition-colors"
          >Deploy</span
        >
      </button>
    </div>
  </div>
  <Tooltip.Root tether={setupTether} bind:open bind:triggerId>
    {#snippet children({ payload })}
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={8}
          class="animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 origin-(--bits-tooltip-content-transform-origin)"
        >
          <div
            class="rounded-input border-dark-10 bg-background shadow-popover outline-hidden z-0 w-[290px] border p-3"
          >
            <p class="text-sm font-semibold">
              {payload?.title ?? "Setup step"}
            </p>
            <p class="text-foreground/70 mt-1 text-xs leading-relaxed">
              {payload?.description ??
                "Open a step manually to guide first-time users."}
            </p>
          </div>
        </Tooltip.Content>
      </Tooltip.Portal>
    {/snippet}
  </Tooltip.Root>
</Tooltip.Provider>
```

## Mobile Tooltips

Tooltips are *not* supported on mobile devices. The intent of a tooltip is to provide a "tip" about a "tool" before the user interacts with that tool (in most cases, a button).

This is not possible on mobile devices, because there is no sense of hover on mobile. If a user were to press/touch a button with a tooltip, the action that button triggers would be taken before they were even able to see the tooltip, which renders it useless.

If you are using a tooltip on a button without an action, you should consider using a [Popover](/docs/components/popover) instead.

If you'd like to learn more about how we came to this decision, here are some useful resources:

> The tooltip is not the appropriate role for the more information "i" icon, ⓘ. A tooltip is directly associated with the owning element. The ⓘ isn't 'described by' detailed information; the tool or control is.
>
> [MDN ARIA Tooltips](https://arc.net/l/quote/zfvjgalg)



> Tooltips should only ever contain non-essential content. The best approach to writing tooltip content is to always assume it may never be read.
>
> [Tooltips in the time of WCAG 2.1](https://arc.net/l/quote/gdrkepxb)

## Reusable Components

It's recommended to use the `Tooltip` primitives to build your own custom tooltip component that can be used throughout your application.

Below is an example of how you might create a reusable tooltip component that can be used throughout your application. Of course, this isn't the only way to do it, but it should give you a good idea of how to compose the primitives.

MyTooltip.svelte

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  import { type Snippet } from "svelte";
  type Props = Tooltip.RootProps & {
    trigger: Snippet;
    triggerProps?: Tooltip.TriggerProps;
  };
  let {
    open = $bindable(false),
    children,
    trigger,
    triggerProps = {},
    ...restProps
  }: Props = $props();
</script>
<!--
 Ensure you have a `Tooltip.Provider` component wrapping
 your root layout content
-->
<Tooltip.Root bind:open {...restProps}>
  <Tooltip.Trigger {...triggerProps}>
    {@render trigger()}
  </Tooltip.Trigger>
  <Tooltip.Portal>
    <Tooltip.Content>
      <Tooltip.Arrow />
      {@render children?.()}
    </Tooltip.Content>
  </Tooltip.Portal>
</Tooltip.Root>
```

You could then use the `MyTooltip` component in your application like so:

+page.svelte

```svelte
<script lang="ts">
  import MyTooltip from "$lib/components/MyTooltip.svelte";
  import BoldIcon from "..some-icon-library"; // not real
</script>
<MyTooltip triggerProps={{ onclick: () => alert("changed to bold!") }}>
  {#snippet trigger()}
    <BoldIcon />
  {/snippet}
  Change font to bold
</MyTooltip>
```

## Delay Duration

You can change how long a user needs to hover over a trigger before the tooltip appears by setting the `delayDuration` prop on the `Tooltip.Root` or `Tooltip.Provider` component.

```svelte
<Tooltip.Root delayDuration={200}>
  <!-- .... -->
</Tooltip.Root>
```

## Skip Delay Duration

When multiple tooltips share a `Tooltip.Provider`, moving quickly from one trigger to another would normally require waiting through the full `delayDuration` each time. The `skipDelayDuration` prop controls a grace period: if the user re-enters any trigger within that window after closing a tooltip, it opens instantly instead of waiting.

```svelte
<Tooltip.Provider delayDuration={600} skipDelayDuration={200}>
  <Tooltip.Root><!-- ... --></Tooltip.Root>
  <Tooltip.Root><!-- ... --></Tooltip.Root>
  <Tooltip.Root><!-- ... --></Tooltip.Root>
</Tooltip.Provider>
```

This is ideal for toolbars, nav items, or any group of controls where the user's intent to scan tooltips is clear once they've opened the first one. Hover any button below, then move across the rest. Subsequent tooltips will open without the delay.

Expand Code

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  import TextB from "phosphor-svelte/lib/TextB";
  import TextItalic from "phosphor-svelte/lib/TextItalic";
  import TextUnderline from "phosphor-svelte/lib/TextUnderline";
  import TextStrikethrough from "phosphor-svelte/lib/TextStrikethrough";
  import Link from "phosphor-svelte/lib/Link";
  import ListBullets from "phosphor-svelte/lib/ListBullets";
  import ListNumbers from "phosphor-svelte/lib/ListNumbers";
  import Code from "phosphor-svelte/lib/Code";
  const tools = [
    { icon: TextB, label: "Bold", shortcut: "⌘B" },
    { icon: TextItalic, label: "Italic", shortcut: "⌘I" },
    { icon: TextUnderline, label: "Underline", shortcut: "⌘U" },
    { icon: TextStrikethrough, label: "Strikethrough", shortcut: "⌘⇧X" },
    { icon: Link, label: "Link", shortcut: "⌘K" },
    { icon: ListBullets, label: "Bullet list", shortcut: "⌘⇧8" },
    { icon: ListNumbers, label: "Numbered list", shortcut: "⌘⇧7" },
    { icon: Code, label: "Code", shortcut: "⌘E" }
  ];
</script>
<Tooltip.Provider delayDuration={600} skipDelayDuration={200}>
  <div
    class="rounded-10px border-border bg-background-alt shadow-mini inline-flex items-center gap-0.5 border p-1"
  >
    {#each tools as tool, i (tool.label)}
      {#if i === 4}
        <div class="bg-border mx-0.5 h-5 w-px shrink-0"></div>
      {/if}
      <Tooltip.Root>
        <Tooltip.Trigger
          class="rounded-9px text-foreground/70 hover:bg-muted hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground inline-flex size-8 items-center justify-center transition-colors"
        >
          <tool.icon class="size-4" weight="bold" />
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            sideOffset={8}
            class="data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 origin-(--bits-tooltip-content-transform-origin)"
          >
            <div
              class="rounded-input border-dark-10 bg-background shadow-popover outline-hidden flex items-center gap-2 border px-2.5 py-1.5"
            >
              <span class="text-sm font-medium">{tool.label}</span>
              <kbd
                class="border-dark-10 text-foreground/50 bg-background-alt rounded-[4px] border px-1.5 py-0.5 font-mono text-[11px] leading-none"
              >
                {tool.shortcut}
              </kbd>
            </div>
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    {/each}
  </div>
</Tooltip.Provider>
```

## Close on Trigger Click

By default, the tooltip will close when the user clicks the trigger. If you want to disable this behavior, you can set the `disableCloseOnTriggerClick` prop to `true`.

```svelte
<Tooltip.Root disableCloseOnTriggerClick>
  <!-- .... -->
</Tooltip.Root>
```

## Hoverable Content

By default, the tooltip will remain open when the user hovers over the content. If you instead want the tooltip to close as the user moves their mouse towards the content, you can set the `disableHoverableContent` prop to `true`.

```svelte
<Tooltip.Root disableHoverableContent>
  <!-- .... -->
</Tooltip.Root>
```

## Non-Keyboard Focus

If you want to prevent opening the tooltip when the user focuses the trigger without using the keyboard, you can set the `ignoreNonKeyboardFocus` prop to `true`.

```svelte
<Tooltip.Root ignoreNonKeyboardFocus>
  <!-- .... -->
</Tooltip.Root>
```

## Svelte Transitions

You can use the `forceMount` prop along with the `child` snippet to forcefully mount the `Tooltip.Content` component to use Svelte Transitions or another animation library that requires more control.

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  import { fly, fade } from "svelte/transition";
</script>
<Tooltip.Root>
  <!-- ... other tooltip components -->
  <Tooltip.Content forceMount>
    {#snippet child({ wrapperProps, props, open })}
      {#if open}
        <div {...wrapperProps}>
          <div {...props} transition:fly>
            <!-- ... -->
          </div>
        </div>
      {/if}
    {/snippet}
  </Tooltip.Content>
</Tooltip.Root>
```

Of course, this isn't the prettiest syntax, so it's recommended to create your own reusable content components that handles this logic if you intend to use this approach throughout your app. For more information on using transitions with Bits UI components, see the [Transitions](/docs/transitions) documentation.

Expand Code

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  import MagicWand from "phosphor-svelte/lib/MagicWand";
  import { fly } from "svelte/transition";
</script>
<Tooltip.Provider>
  <Tooltip.Root delayDuration={200}>
    <Tooltip.Trigger
      class="border-border-input bg-background-alt shadow-btn ring-dark ring-offset-background
		hover:bg-muted focus-visible:ring-dark focus-visible:ring-offset-background focus-visible:outline-hidden inline-flex size-10 items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      <MagicWand class="size-5" />
    </Tooltip.Trigger>
    <Tooltip.Content sideOffset={8} forceMount>
      {#snippet child({ wrapperProps, props, open })}
        {#if open}
          <div {...wrapperProps}>
            <div {...props} transition:fly={{ duration: 300 }}>
              <div
                class="rounded-input border-dark-10 bg-background shadow-popover outline-hidden z-0 flex items-center justify-center border p-3 text-sm font-medium"
              >
                Make some magic!
              </div>
            </div>
          </div>
        {/if}
      {/snippet}
    </Tooltip.Content>
  </Tooltip.Root>
</Tooltip.Provider>
```

You can combine the same force-mount transition pattern with singleton triggers:

Expand Code

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  import { fly } from "svelte/transition";
  type PlanPayload = {
    name: string;
    description: string;
  };
  const planTether = Tooltip.createTether<PlanPayload>();
  const plans = [
    {
      id: "starter",
      label: "Starter",
      payload: {
        name: "Starter plan",
        description:
          "Great for small teams shipping one project with basic analytics."
      }
    },
    {
      id: "growth",
      label: "Growth",
      payload: {
        name: "Growth plan",
        description:
          "Adds feature flags, role permissions, and alert integrations."
      }
    },
    {
      id: "enterprise",
      label: "Enterprise",
      payload: {
        name: "Enterprise plan",
        description:
          "Includes SSO, audit trails, and dedicated support response SLAs."
      }
    }
  ];
</script>
<Tooltip.Provider delayDuration={200}>
  <Tooltip.Root tether={planTether}>
    {#snippet children({ payload })}
      <div
        class="rounded-10px border-border bg-background-alt shadow-mini flex flex-wrap items-center gap-1 border p-1"
      >
        {#each plans as plan (plan.id)}
          <Tooltip.Trigger
            tether={planTether}
            payload={plan.payload}
            class="rounded-9px text-foreground/80 hover:bg-muted data-[state=open]:bg-muted inline-flex h-9 items-center px-3 text-sm font-medium transition-colors"
          >
            {plan.label}
          </Tooltip.Trigger>
        {/each}
      </div>
      <Tooltip.Portal>
        <Tooltip.Content sideOffset={8} forceMount>
          {#snippet child({ wrapperProps, props, open })}
            {#if open}
              <div {...wrapperProps}>
                <div {...props} transition:fly={{ y: 8, duration: 180 }}>
                  <div
                    class="rounded-input border-dark-10 bg-background shadow-popover outline-hidden z-0 w-[300px] border p-3"
                  >
                    <p class="text-sm font-semibold">
                      {payload?.name ?? "Plan details"}
                    </p>
                    <p class="text-foreground/70 mt-1 text-xs leading-relaxed">
                      {payload?.description ??
                        "forceMount keeps one tooltip node mounted so transitions stay smooth while content changes."}
                    </p>
                  </div>
                </div>
              </div>
            {/if}
          {/snippet}
        </Tooltip.Content>
      </Tooltip.Portal>
    {/snippet}
  </Tooltip.Root>
</Tooltip.Provider>
```

## Opt-out of Floating UI

When you use the `Tooltip.Content` component, Bits UI uses [Floating UI](https://floating-ui.com/) to position the content relative to the trigger, similar to other popover-like components.

You can opt-out of this behavior by instead using the `Tooltip.ContentStatic` component. This component does not use Floating UI and leaves positioning the content entirely up to you.

```svelte
<Tooltip.Root>
  <Tooltip.Trigger>Hello</Tooltip.Trigger>
  <Tooltip.ContentStatic>
    <!-- ... -->
  </Tooltip.ContentStatic>
</Tooltip.Root>
```

##### Note

When using the `Tooltip.ContentStatic` component, the `Tooltip.Arrow` component will not be rendered relative to it as it is designed to be used with `Tooltip.Content`.

## Custom Anchor

By default, the `Tooltip.Content` is anchored to the `Tooltip.Trigger` component, which determines where the content is positioned.

If you wish to instead anchor the content to a different element, you can pass either a selector `string` or an `HTMLElement` to the `customAnchor` prop of the `Tooltip.Content` component.

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  let customAnchor = $state<HTMLElement>(null!);
</script>
<div bind:this={customAnchor}></div>
<Tooltip.Root>
  <Tooltip.Trigger />
  <Tooltip.Content {customAnchor}>
    <!-- ... -->
  </Tooltip.Content>
</Tooltip.Root>
```

Expand Code

```svelte
<script lang="ts">
  import { Tooltip } from "bits-ui";
  import MagicWand from "phosphor-svelte/lib/MagicWand";
  let customAnchor = $state<HTMLElement | null>(null);
</script>
<div class="flex items-center gap-6">
  <div class="rounded-md border p-3" bind:this={customAnchor}>
    Custom Anchor
  </div>
  <Tooltip.Provider>
    <Tooltip.Root delayDuration={200}>
      <Tooltip.Trigger
        class="border-border-input bg-background-alt shadow-btn ring-dark ring-offset-background
			hover:bg-muted focus-visible:ring-dark focus-visible:ring-offset-background focus-visible:outline-hidden inline-flex size-10 items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        <MagicWand class="size-5" />
      </Tooltip.Trigger>
      <Tooltip.Content
        sideOffset={8}
        {customAnchor}
        class="animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--bits-tooltip-content-transform-origin)"
      >
        <div
          class="rounded-input border-dark-10 bg-background shadow-popover outline-hidden z-0 flex items-center justify-center border p-3 text-sm font-medium"
        >
          Make some magic!
        </div>
      </Tooltip.Content>
    </Tooltip.Root>
  </Tooltip.Provider>
</div>
```

## API Reference

### Tooltip.Provider

A provider component which contains shared state and logic for the tooltips within its subtree.

| Property                     | Type      | Description                                                                                                                                               | Details |
| ---------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `delayDuration`              | `number`  | The amount of time in milliseconds to delay opening the tooltip when hovering over the trigger.`Default: 700`                                             |         |
| `disableHoverableContent`    | `boolean` | Whether or not to disable the hoverable content. This is useful when the content contains interactive elements.`Default: false`                           |         |
| `disabled`                   | `boolean` | Whether or not the tooltip is disabled.`Default: false`                                                                                                   |         |
| `disableCloseOnTriggerClick` | `boolean` | Whether or not to close the tooltip when pressing the escape key. This is useful when the content contains interactive elements.`Default: false`          |         |
| `skipDelayDuration`          | `number`  | The amount of time in milliseconds to delay opening the tooltip when the user has used their mouse to hover over the trigger.`Default: 300`               |         |
| `ignoreNonKeyboardFocus`     | `boolean` | Whether or not to ignore the tooltip when the focus is not on the trigger. This is useful when the content contains interactive elements.`Default: false` |         |
| `children`                   | `Snippet` | The children content to render.`Default:  —— undefined`                                                                                                   |         |

### Tooltip.Root

The root component containing the parts of the tooltip. Must be a descendant of a `Tooltip.Provider` component. In singleton mode, root children snippet props include `open`, `triggerId`, and `payload`.

| Property                     | Type                                 | Description                                                                                                                                                | Details |
| ---------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `open` $bindable             | `boolean`                            | The open state of the component.`Default: false`                                                                                                           |         |
| `onOpenChange`               | `function` - (open: boolean) => void | A callback function called when the open state changes.`Default:  —— undefined`                                                                            |         |
| `onOpenChangeComplete`       | `function` - (open: boolean) => void | A callback function called after the open state changes and all animations have completed.`Default:  —— undefined`                                         |         |
| `disabled`                   | `boolean`                            | Whether or not the tooltip is disabled.`Default: false`                                                                                                    |         |
| `delayDuration`              | `number`                             | The amount of time in milliseconds to delay opening the tooltip when hovering over the trigger.`Default: 700`                                              |         |
| `disableHoverableContent`    | `boolean`                            | Whether or not to disable the hoverable content. This is useful when the content contains interactive elements.`Default: false`                            |         |
| `disableCloseOnTriggerClick` | `boolean`                            | Whether or not to close the tooltip when pressing the escape key. This is useful when the content contains interactive elements.`Default: false`           |         |
| `ignoreNonKeyboardFocus`     | `boolean`                            | Whether or not to ignore the tooltip when the focus is not on the trigger. This is useful when the content contains interactive elements.`Default: false`  |         |
| `triggerId` $bindable        | `string \| null`                     | The active trigger id for controlled singleton tooltips. Useful with `bind:triggerId` and programmatic open behavior.`Default: null`                       |         |
| `tether`                     | `TooltipTether<any>`                 | A shared tether object created by `Tooltip.createTether()` used to connect detached triggers and infer root snippet payload types.`Default:  —— undefined` |         |
| `children`                   | `Snippet`                            | The children content to render.`Default:  —— undefined`                                                                                                    |         |

### Tooltip.Trigger

A component which triggers the opening and closing of the tooltip on hover or focus.

| Property        | Type                                                                  | Description                                                                                                                                                | Details |
| --------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `disabled`      | `boolean`                                                             | Whether or not the tooltip trigger is disabled.`Default: false`                                                                                            |         |
| `payload`       | `Payload`                                                             | Payload associated with this trigger. The active payload is available from the `Tooltip.Root` children snippet props.`Default:  —— undefined`              |         |
| `tether`        | `TooltipTether<any>`                                                  | A shared tether object created by `Tooltip.createTether()` used to connect detached triggers and infer root snippet payload types.`Default:  —— undefined` |         |
| `ref` $bindable | `HTMLButtonElement`                                                   | The underlying DOM element being rendered. You can bind to this to get a reference to the element.`Default: null`                                          |         |
| `children`      | `Snippet`                                                             | The children content to render.`Default:  —— undefined`                                                                                                    |         |
| `child`         | `Snippet` - type SnippetProps = { props: Record\<string, unknown>; }; | Use render delegation to render your own element. See [Child Snippet](/docs/child-snippet) docs for more information.`Default:  —— undefined`              |         |

| Data Attribute         | Value                                                 | Description                                                                                                                                                                                | Details |
| ---------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `data-state`           | `enum` - 'delayed-open' \| 'instant-open' \| 'closed' | Whether/how the tooltip is open or closed. When open, if there is a delay, the value will be 'delayed-open', otherwise it will be 'instant-open'. When closed, the value will be 'closed'. |         |
| `data-tooltip-trigger` | `''`                                                  | Present on the tooltip trigger element.                                                                                                                                                    |         |

### Tooltip.Content

The contents of the tooltip which are displayed when the tooltip is open.

| Property                  | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Description                                                                                                                                                                                                                                                                                                                                                                                                                          | Details |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `side`                    | `enum` - 'top' \| 'bottom' \| 'left' \| 'right'                                                                                                                                                                                                                                                                                                                                                                                                         | The preferred side of the anchor to render the floating element against when open. Will be reversed when collisions occur.`Default: 'bottom'`                                                                                                                                                                                                                                                                                        |         |
| `sideOffset`              | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                | The distance in pixels from the anchor to the floating element.`Default: 0`                                                                                                                                                                                                                                                                                                                                                          |         |
| `align`                   | `enum` - 'start' \| 'center' \| 'end'                                                                                                                                                                                                                                                                                                                                                                                                                   | The preferred alignment of the anchor to render the floating element against when open. This may change when collisions occur.`Default: 'start'`                                                                                                                                                                                                                                                                                     |         |
| `alignOffset`             | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                | The distance in pixels from the anchor to the floating element.`Default: 0`                                                                                                                                                                                                                                                                                                                                                          |         |
| `arrowPadding`            | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                | The amount in pixels of virtual padding around the viewport edges to check for overflow which will cause a collision.`Default: 0`                                                                                                                                                                                                                                                                                                    |         |
| `avoidCollisions`         | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                               | When `true`, overrides the `side` and `align` options to prevent collisions with the boundary edges.`Default: true`                                                                                                                                                                                                                                                                                                                  |         |
| `collisionBoundary`       | `union` - Element \| null                                                                                                                                                                                                                                                                                                                                                                                                                               | A boundary element or array of elements to check for collisions against.`Default:  —— undefined`                                                                                                                                                                                                                                                                                                                                     |         |
| `collisionPadding`        | `union` - number \| Partial\<Record\<Side, number>>                                                                                                                                                                                                                                                                                                                                                                                                     | The amount in pixels of virtual padding around the viewport edges to check for overflow which will cause a collision.`Default: 0`                                                                                                                                                                                                                                                                                                    |         |
| `sticky`                  | `enum` - 'partial' \| 'always'                                                                                                                                                                                                                                                                                                                                                                                                                          | The sticky behavior on the align axis. `'partial'` will keep the content in the boundary as long as the trigger is at least partially in the boundary whilst `'always'` will keep the content in the boundary regardless.`Default: 'partial'`                                                                                                                                                                                        |         |
| `hideWhenDetached`        | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                               | When `true`, hides the content when it is detached from the DOM. This is useful for when you want to hide the content when the user scrolls away.`Default: true`                                                                                                                                                                                                                                                                     |         |
| `updatePositionStrategy`  | `enum` - 'optimized' \| 'always'                                                                                                                                                                                                                                                                                                                                                                                                                        | The strategy to use when updating the position of the content. When `'optimized'` the content will only be repositioned when the trigger is in the viewport. When `'always'` the content will be repositioned whenever the position changes.`Default: 'optimized'`                                                                                                                                                                   |         |
| `strategy`                | `enum` - 'fixed' \| 'absolute'                                                                                                                                                                                                                                                                                                                                                                                                                          | The positioning strategy to use for the floating element. When `'fixed'` the element will be positioned relative to the viewport. When `'absolute'` the element will be positioned relative to the nearest positioned ancestor.`Default: 'fixed'`                                                                                                                                                                                    |         |
| `preventScroll`           | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                               | When `true`, prevents the body from scrolling when the content is open. This is useful when you want to use the content as a modal.`Default: true`                                                                                                                                                                                                                                                                                   |         |
| `customAnchor`            | `union` - string \| HTMLElement \| Measurable \| null                                                                                                                                                                                                                                                                                                                                                                                                   | Use an element other than the trigger to anchor the content to. If provided, the content will be anchored to the provided element instead of the trigger.`Default: null`                                                                                                                                                                                                                                                             |         |
| `onInteractOutside`       | `function` - (event: PointerEvent) => void                                                                                                                                                                                                                                                                                                                                                                                                              | Callback fired when an outside interaction event occurs, which is a `pointerdown` event. You can call `event.preventDefault()` to prevent the default behavior of handling the outside interaction.`Default:  —— undefined`                                                                                                                                                                                                          |         |
| `onFocusOutside`          | `function` - (event: FocusEvent) => void                                                                                                                                                                                                                                                                                                                                                                                                                | Callback fired when focus leaves the dismissible layer. You can call `event.preventDefault()` to prevent the default behavior on focus leaving the layer.`Default:  —— undefined`                                                                                                                                                                                                                                                    |         |
| `interactOutsideBehavior` | `enum` - 'close' \| 'ignore' \| 'defer-otherwise-close' \| 'defer-otherwise-ignore'                                                                                                                                                                                                                                                                                                                                                                     | The behavior to use when an interaction occurs outside of the floating content. `'close'` will close the content immediately. `'ignore'` will prevent the content from closing. `'defer-otherwise-close'` will defer to the parent element if it exists, otherwise it will close the content. `'defer-otherwise-ignore'` will defer to the parent element if it exists, otherwise it will ignore the interaction.`Default: 'close'`  |         |
| `onEscapeKeydown`         | `function` - (event: KeyboardEvent) => void                                                                                                                                                                                                                                                                                                                                                                                                             | Callback fired when an escape keydown event occurs in the floating content. You can call `event.preventDefault()` to prevent the default behavior of handling the escape keydown event.`Default:  —— undefined`                                                                                                                                                                                                                      |         |
| `escapeKeydownBehavior`   | `enum` - 'close' \| 'ignore' \| 'defer-otherwise-close' \| 'defer-otherwise-ignore'                                                                                                                                                                                                                                                                                                                                                                     | The behavior to use when an escape keydown event occurs in the floating content. `'close'` will close the content immediately. `'ignore'` will prevent the content from closing. `'defer-otherwise-close'` will defer to the parent element if it exists, otherwise it will close the content. `'defer-otherwise-ignore'` will defer to the parent element if it exists, otherwise it will ignore the interaction.`Default: 'close'` |         |
| `forceMount`              | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                               | Whether or not to forcefully mount the content. This is useful if you want to use Svelte transitions or another animation library for the content.`Default: false`                                                                                                                                                                                                                                                                   |         |
| `dir`                     | `enum` - 'ltr' \| 'rtl'                                                                                                                                                                                                                                                                                                                                                                                                                                 | The reading direction of the app.`Default: 'ltr'`                                                                                                                                                                                                                                                                                                                                                                                    |         |
| `ref` $bindable           | `HTMLDivElement`                                                                                                                                                                                                                                                                                                                                                                                                                                        | The underlying DOM element being rendered. You can bind to this to get a reference to the element.`Default: null`                                                                                                                                                                                                                                                                                                                    |         |
| `children`                | `Snippet`                                                                                                                                                                                                                                                                                                                                                                                                                                               | The children content to render.`Default:  —— undefined`                                                                                                                                                                                                                                                                                                                                                                              |         |
| `child`                   | `Snippet` - type ChildSnippetProps = { /\*\* \* Props for the positioning wrapper \* Do not style this element - \* styling should be applied to the content element \*/ wrapperProps: Record\<string, unknown>; /\*\* \* Props for your content element \* Apply your custom styles here \*/ props: Record\<string, unknown>; /\*\* \* Content visibility state \* Use this for conditional rendering with \* Svelte transitions \*/ open: boolean; }; | Use render delegation to render your own element. See [Child Snippet](/docs/child-snippet) docs for more information.`Default:  —— undefined`                                                                                                                                                                                                                                                                                        |         |

| Data Attribute         | Value                                                 | Description                                                                                                                                                                                | Details |
| ---------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `data-state`           | `enum` - 'delayed-open' \| 'instant-open' \| 'closed' | Whether/how the tooltip is open or closed. When open, if there is a delay, the value will be 'delayed-open', otherwise it will be 'instant-open'. When closed, the value will be 'closed'. |         |
| `data-starting-style`  | `''`                                                  | Present during the initial open frame. Use this to define the starting styles for CSS transitions.                                                                                         |         |
| `data-ending-style`    | `''`                                                  | Present while closing before unmount. Use this to define the ending styles for CSS transitions.                                                                                            |         |
| `data-tooltip-content` | `''`                                                  | Present on the tooltip content element.                                                                                                                                                    |         |

| CSS Variable                              | Description                                  | Details |
| ----------------------------------------- | -------------------------------------------- | ------- |
| `--bits-tooltip-content-transform-origin` | The transform origin of the content element. |         |
| `--bits-tooltip-content-available-width`  | The available width of the content element.  |         |
| `--bits-tooltip-content-available-height` | The available height of the content element. |         |
| `--bits-tooltip-anchor-width`             | The width of the anchor element.             |         |
| `--bits-tooltip-anchor-height`            | The height of the anchor element.            |         |

### Tooltip.ContentStatic

The contents of the tooltip which are displayed when the tooltip is open. (Static/No Floating UI)

| Property                  | Type                                                                                      | Description                                                                                                                                                                                                                                                                                                                                                                                                                          | Details |
| ------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `onInteractOutside`       | `function` - (event: PointerEvent) => void                                                | Callback fired when an outside interaction event occurs, which is a `pointerdown` event. You can call `event.preventDefault()` to prevent the default behavior of handling the outside interaction.`Default:  —— undefined`                                                                                                                                                                                                          |         |
| `onFocusOutside`          | `function` - (event: FocusEvent) => void                                                  | Callback fired when focus leaves the dismissible layer. You can call `event.preventDefault()` to prevent the default behavior on focus leaving the layer.`Default:  —— undefined`                                                                                                                                                                                                                                                    |         |
| `interactOutsideBehavior` | `enum` - 'close' \| 'ignore' \| 'defer-otherwise-close' \| 'defer-otherwise-ignore'       | The behavior to use when an interaction occurs outside of the floating content. `'close'` will close the content immediately. `'ignore'` will prevent the content from closing. `'defer-otherwise-close'` will defer to the parent element if it exists, otherwise it will close the content. `'defer-otherwise-ignore'` will defer to the parent element if it exists, otherwise it will ignore the interaction.`Default: 'close'`  |         |
| `onEscapeKeydown`         | `function` - (event: KeyboardEvent) => void                                               | Callback fired when an escape keydown event occurs in the floating content. You can call `event.preventDefault()` to prevent the default behavior of handling the escape keydown event.`Default:  —— undefined`                                                                                                                                                                                                                      |         |
| `escapeKeydownBehavior`   | `enum` - 'close' \| 'ignore' \| 'defer-otherwise-close' \| 'defer-otherwise-ignore'       | The behavior to use when an escape keydown event occurs in the floating content. `'close'` will close the content immediately. `'ignore'` will prevent the content from closing. `'defer-otherwise-close'` will defer to the parent element if it exists, otherwise it will close the content. `'defer-otherwise-ignore'` will defer to the parent element if it exists, otherwise it will ignore the interaction.`Default: 'close'` |         |
| `forceMount`              | `boolean`                                                                                 | Whether or not to forcefully mount the content. This is useful if you want to use Svelte transitions or another animation library for the content.`Default: false`                                                                                                                                                                                                                                                                   |         |
| `dir`                     | `enum` - 'ltr' \| 'rtl'                                                                   | The reading direction of the app.`Default: 'ltr'`                                                                                                                                                                                                                                                                                                                                                                                    |         |
| `ref` $bindable           | `HTMLDivElement`                                                                          | The underlying DOM element being rendered. You can bind to this to get a reference to the element.`Default: null`                                                                                                                                                                                                                                                                                                                    |         |
| `children`                | `Snippet`                                                                                 | The children content to render.`Default:  —— undefined`                                                                                                                                                                                                                                                                                                                                                                              |         |
| `child`                   | `Snippet` - type ChildSnippetProps = { open: boolean; props: Record\<string, unknown>; }; | Use render delegation to render your own element. See [Child Snippet](/docs/child-snippet) docs for more information.`Default:  —— undefined`                                                                                                                                                                                                                                                                                        |         |

| Data Attribute         | Value                                                 | Description                                                                                                                                                                                | Details |
| ---------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `data-state`           | `enum` - 'delayed-open' \| 'instant-open' \| 'closed' | Whether/how the tooltip is open or closed. When open, if there is a delay, the value will be 'delayed-open', otherwise it will be 'instant-open'. When closed, the value will be 'closed'. |         |
| `data-starting-style`  | `''`                                                  | Present during the initial open frame. Use this to define the starting styles for CSS transitions.                                                                                         |         |
| `data-ending-style`    | `''`                                                  | Present while closing before unmount. Use this to define the ending styles for CSS transitions.                                                                                            |         |
| `data-tooltip-content` | `''`                                                  | Present on the tooltip content element.                                                                                                                                                    |         |

### Tooltip.Arrow

An optional arrow element which points to the trigger when the tooltip is open.

| Property        | Type                                                                  | Description                                                                                                                                   | Details |
| --------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `width`         | `number`                                                              | The width of the arrow in pixels.`Default: 8`                                                                                                 |         |
| `height`        | `number`                                                              | The height of the arrow in pixels.`Default: 8`                                                                                                |         |
| `ref` $bindable | `HTMLDivElement`                                                      | The underlying DOM element being rendered. You can bind to this to get a reference to the element.`Default: null`                             |         |
| `children`      | `Snippet`                                                             | The children content to render.`Default:  —— undefined`                                                                                       |         |
| `child`         | `Snippet` - type SnippetProps = { props: Record\<string, unknown>; }; | Use render delegation to render your own element. See [Child Snippet](/docs/child-snippet) docs for more information.`Default:  —— undefined` |         |

| Data Attribute       | Value                                           | Description                                   | Details |
| -------------------- | ----------------------------------------------- | --------------------------------------------- | ------- |
| `data-arrow`         | `''`                                            | Present on the arrow element.                 |         |
| `data-tooltip-arrow` | `''`                                            | Present on the arrow element.                 |         |
| `data-side`          | `enum` - 'top' \| 'right' \| 'bottom' \| 'left' | The side of the tooltip that the arrow is on. |         |

### Tooltip.Portal

When used, will render the tooltip content into the body or custom `to` element when open

| Property   | Type                        | Description                                                                                                                      | Details |
| ---------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `to`       | `union` - Element \| string | Where to render the content when it is open. Defaults to the body.`Default: document.body`                                       |         |
| `disabled` | `boolean`                   | Whether the portal is disabled or not. When disabled, the content will be rendered in its original DOM location.`Default: false` |         |
| `children` | `Snippet`                   | The children content to render.`Default:  —— undefined`                                                                          |         |

[Previous Toolbar](/docs/components/toolbar) [Next BitsConfig](/docs/utilities/bits-config)