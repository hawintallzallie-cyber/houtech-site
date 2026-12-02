/*
  Write-ups - the long-form pieces that live under /documentation.

  A write-up here is a thing that was BUILT, written up the way the Home Lab
  is written up: a dateline, an opener, the three questions a reader actually has
  (how was it built, what went wrong, where is it now), and a contents rail.
  They reuse the Panel type and the PanelArticle layout rather than inventing a
  second article shape, so a change to how an article reads lands on all of
  them at once.

  Why these are a separate list from `panels`:

    panels      The doors on the landing board. Root URLs - /home-lab,
                /ai-cyber-range - because those go on a resume next to the line
                that mentions them, and that line is not the place to explain a
                folder structure.
    writeups    Everything else that was built and written down. These hang off
                Documentation, which is where the notes already live, so the
                account of a build sits beside the guides that came out of it
                rather than in a second library of its own.

  A write-up graduates to a door when it is big enough to be looked for by
  name. Nothing here is that yet.

  WHAT IS REAL: every date, number, tool name and failure below is from the
  vault. The `tagline` is the one line in the user's own voice and is left as a
  visible placeholder rather than written for him.
*/
import type { Panel } from './panels';

export const writeups: Panel[] = [
  {
    slug: 'network-segmentation',
    title: 'How the network is segmented',
    kind: 'build',
    format: 'article',
    /*
      DRAFTED 2026-11-28 from Projects/Network Architecture v1.md, the VLAN and
      firewall rows of Projects/Decisions Log.md, and sections 3, 4, 6 and 9 of
      Projects/Homelab As-Built.md. Written with the houtech-voice skill. No
      sentence is reused from the Home Lab page, on Michael's instruction.

      SCRUBBED: every MAC address, the previous owner's domain, the hostnames
      that carry a person's name, and the public address. The 10.10.x.x
      addresses stay, because they are RFC 1918 lab ranges and the VLAN map
      diagram already publishes them.

      ONE CORRECTION TO THE SITE'S OWN RECORD: the Home Lab page used to say
      inter-VLAN routing had moved onto the switch's SVIs. The vault says the
      opposite, in a dated decision with the rejected option written beside it,
      and the vault wins. Routing is on OPNsense; the switch holds one SVI for
      its own management and routes nothing.
    */
    dateline: 'October - November 2026',
    angle: 'Network design',
    tagline: '[placeholder: one line, in your words - what this write-up is]',
    facts: [
      { label: 'Six VLANs' },
      { label: 'Router-on-a-stick' },
      { label: 'Default deny between segments' },
      { label: 'Serial console only' },
    ],
    /* MICHAEL'S OWN LINE, 2026-11-28. Only change: the capital T after the
       first comma is lowercased. */
    brief: 'This is how I split one flat network into six, the layout and “why” behind '
         + 'every decision, and the three rounds of reviewing it took before the rules '
         + 'were right.',
    sections: [
      {
        id: 'built',
        heading: 'How it was built',
        teaser: 'Five VLANs by trust level, one trunk, and every flow between them through the firewall.',
        /*
          The diagram belongs to this write-up now. It came off the Home Lab
          page on 2026-11-28 when that page became the physical build, and this
          is the section it was always drawn for: every zone meeting at the
          firewall is the argument the paragraphs around it are making.
        */
        diagram: 'vlan-map',
        tables: [{
          after: 1,
          plain: true,
          head: ['VLAN', 'Subnet', 'What is on it'],
          rows: [
            ['10 MGMT', '10.10.10.0/24', 'Proxmox hosts, iDRACs, the switch, the admin PC'],
            ['20 TRUSTED', '10.10.20.0/24', 'Personal devices'],
            ['30 LAB', '10.10.30.0/24', 'The NUC, Technitium, Mission Control'],
            ['40 IOT', '10.10.40.0/24', 'Smart-home gear and printers'],
            ['50 GUEST', '10.10.50.0/24', 'Visitors'],
            ['60 EGRESS', '10.10.60.0/24', 'The AI range’s only way out'],
          ],
          caption: 'Third octet matches the VLAN ID, so I never have to look one up.',
        },
          {
            after: 5,
            plain: true,
            head: ['From', 'Can reach', 'Cannot reach'],
            rows: [
              ['MGMT', 'Everything', 'Nothing'],
              ['TRUSTED', 'Internet, LAB services, IOT devices', 'MGMT, GUEST'],
              ['LAB', 'Internet, IOT', 'MGMT, TRUSTED, GUEST'],
              ['IOT', 'Internet', 'Every other segment'],
              ['GUEST', 'Internet', 'Every other segment'],
              ['EGRESS 60', 'DNS, NTP, HTTPS out', 'Everything else'],
            ],
            caption: 'Every segment also gets DNS and DHCP from its own gateway. The OPNsense '
                   + 'and Proxmox interfaces answer only from MGMT.',
          },
        ],
        body: [
          /* SHORTENED 2026-11-28. Michael: three sentences to say "fresh
             config". The inherited VLANs breaking DHCP is the only part that
             was carrying anything. */
          'The core switch came to me second-hand with the previous owner’s VLANs still on '
          + 'it, which is what broke DHCP the first time I plugged anything into it, so I '
          + 'wiped it and wrote my own from nothing. I could not explain one line of what '
          + 'was on there.',

          /* MICHAEL'S OWN PARAGRAPH, 2026-11-28, unchanged. */
          'The plan was five VLANs, decided by how much I trust the thing plugged in '
          + 'rather than by what room it is in. In every subnet .1 is the gateway, .2 '
          + 'through .99 are static, and .100 through .200 are DHCP. VLAN 1 stays empty on '
          + 'purpose (the default VLAN is the first thing anybody pokes at, and leaving it '
          + 'unused costs me nothing and is best practice).',

          /* MICHAEL'S OWN PARAGRAPH, 2026-11-28. Only change: "However" after a
             comma is lowercase, which is how he joins a reversal elsewhere
             ("$300 left, however I did not let this limit my build"). */
          'Now the part I spent the longest on. The AT-9924T is a layer 3 switch, so it can '
          + 'route between those VLANs by itself, however I did not use it for that. '
          + 'Inter-VLAN routing runs on OPNsense instead, router-on-a-stick, everything up '
          + 'one tagged trunk and back down again, and the switch keeps exactly one '
          + 'Switched Virtual Interface (SVI) for its own management.',

          /* MICHAEL'S OWN PARAGRAPH, 2026-11-28, with one technical correction.
             His draft labelled the switch-routed traffic "the frame (Layer 2)"
             against "a firewall rule (layer 3)". A layer 3 switch routing
             between VLANs is doing layer 3 work itself, so the layer is not
             what keeps policy out of the path: the fact that the packet never
             leaves the switch is. The sentence now says that instead. Also
             joined his "If the switch routes a frame..." / "Then the frame..."
             into one sentence, because the full stop between them left neither
             half able to stand, and "refused and audited" to "refuse, and
             logged". */
          'Even though it is technically slower. If the switch routes, a packet from the '
          + 'smart-home gear to a Proxmox host never leaves the chassis, so it never '
          + 'reaches a firewall rule and there is no policy at all, there is just a cable '
          + 'that happens to connect them. Sending it up to OPNsense turns every crossing '
          + 'into a decision that something is able to refuse, and log.',

          'The cutover had to happen on a network I was still using, so the trunk to the '
          + 'router box kept VLAN 10 untagged while the other four went up tagged. The '
          + 'firewall and the Proxmox host were already talking untagged on that segment '
          + 'and they carried on through the whole thing without one change. Nothing locked '
          + 'me out, which was the goal.',

          'Then the rules, default deny between every segment, written per VLAN and '
          + 'evaluated top down.',

          /* MICHAEL'S OWN PARAGRAPH, 2026-11-28, with two fixes. "has a
             allowlisted" did not resolve, so the list reads as the three
             things it is. And the third blocked ping target was 10.10.10.6,
             which is warden, the Proxmox host; the media server is CT 130 at
             10.10.10.30 and was never one of the tests (Log/2026-11-12). */
          'A 6th VLAN came later and it is the one I am most careful with. VLAN 60 is the '
          + 'egress path for the AI cyber range, and it exists because the red side of that '
          + 'lab needs a way out to the internet that is logged, allowlisted and nowhere '
          + 'near anything else. Both lab routers can reach their gateway, resolve DNS '
          + 'through Technitium and get HTTPS out. Pinging the internet, the main firewall '
          + 'or the Proxmox host is blocked, and I tested all three before I believed it.',
        ],
      },
      {
        id: 'problems',
        heading: 'Problems we ran into',
        teaser: 'A /32 I did not know I had made, beating the route that was correct.',
        body: [
          /*
            HELD 2026-11-28. Michael cut this section to the top three. Four
            paragraphs came out and are kept here rather than deleted, because
            each one is the only account on the site of the thing it describes.

            1. The Cisco 2960-XR. Michael: "I never bought a Cisco 2960-XR."
               The draft said as much (he decided to, then reversed the next
               day) but it opened on "I decided to buy", which reads as a
               purchase before the reversal lands. If this ever comes back it
               leads with the reversal, not the decision.

               'I almost did the whole cutover on the wrong switch. On 11-05 I
               decided to buy a Cisco 2960-XR and do it there instead, because
               the IP Lite image routes, the IOS would have been CCNA practice,
               and it has SSH so I could automate against it. I reversed that
               the next day. I could not buy it any time soon, the AT-9924T
               already speaks 802.1Q, and VLANs only reach a physical device if
               the switch tags them, so waiting would have left OPNsense holding
               five networks that nothing could actually join.'

            2. The cost of that reversal, which is also the only explanation on
               the site of why the switch is serial-console only (AlliedWare SSH
               is 1.5 and negotiates DES). That fact is still carried by the
               "Serial console only" fact chip, with no reason attached.

               'I wrote the cost of that reversal down rather than pretending it
               was free. No Cisco IOS hands-on, so the CCNA practice moves to
               Packet Tracer, and no SSH automation of the switch at all,
               because AlliedWare's SSH is version 1.5 and negotiates DES. That
               is a 2005 implementation on a 2005 box and I am not turning it
               on, so the switch is managed over a serial console and nowhere
               else.'

            3. The port map. Router box on port 21, not port 1.

               'Before I could tag anything I had to find out what was plugged
               in where, because I inherited the patching along with the switch.
               I read the forwarding database off the console, matched it
               against the ARP table on OPNsense, and worked through it port by
               port. The router box turned out to be on port 21, not port 1
               where my own plan had drawn it. One port had a Dell device on it
               with no IP at all, which took another day to pin down as an
               iDRAC.'

            4. The power flicker. Cut on Michael's instruction.

               'Then a power flicker put the switch back to the configuration
               from before the last rewiring. I had made the changes, tested
               them, and never written them to flash, so the running config was
               all there was and a running config does not survive losing power.
               Nothing was lost that cost more than an evening to redo. I save
               before I close the console now.'
          */
          /*
            CUT TO ONE, 2026-11-28, on Michael's pick. He chose the stray
            gateway over the rule-review problems because it is the one a
            reader could realistically hit themselves. The two rule-review
            paragraphs and the Cradlepoint are held here.

            'The firewall rules took three rounds of review before they were
            right, and every single problem was mine. The first pass had 53 as
            the source port instead of the destination, so DNS would simply not
            have worked. All eight TRUSTED rules had a source of any. The GUEST
            DNS rule had a destination port of any, which would have handed
            Technitium's web interface to anybody on the guest network.'

            'The one that actually got me was the order. On IOT and GUEST the
            rule allowing DNS to Technitium had ended up underneath the rule
            blocking all private networks. First match wins, so that rule would
            never once have been reached, and I would have spent the evening
            blaming the DNS server for something I had typed myself. It took two
            more passes to get both of them to the top.'

            'And the access point. The plan had a Cradlepoint IBR650C bridging
            the guest and IOT SSIDs onto their VLANs, which I had built on a
            line in my own earlier notes saying the unit had 2.4 and 5 GHz
            Wi-Fi. It does not. The IBR650C is the model without Wi-Fi and the
            IBR600C is the one with it, and I had written that line down without
            ever checking it. So the printers cannot move to IOT until I buy a
            VLAN-capable access point, which is $30 to $60 and is now the one
            thing standing between here and finished.'

            NOTE: the Cradlepoint is still the live blocker, and "Where it is
            now" names the access point as the next step without saying why it
            is needed. If that reads as a gap, this is the paragraph that fills
            it.
          */

          /*
            DRAFTED 2026-11-28 from the 11-12 and 11-13 entries in
            Projects/Homelab As-Built.md. Scrubbed: nothing to scrub, the
            addresses here are the lab range and VLAN 60, both already on the
            diagram above.
          */
          'The one that took me longest to see was on the Blue lab’s OPNsense router, and it did not '
          + 'look like a routing problem at all. It could not ping its own gateway at '
          + '10.10.60.1. Everything else was right, so I went through the VLAN 60 rules on '
          + 'the main firewall twice before I accepted that the firewall was not the thing '
          + 'doing it.',

          'I had filled in an upstream gateway of 10.10.60.1 on the LAN interface. OPNsense '
          + 'takes a gateway address and quietly installs a host route for it, a /32, out '
          + 'whatever interface you attached it to. So the router had a /32 sending '
          + '10.10.60.1 down the LAN, and the real 10.10.60.1 is on OPT1, which only has '
          + 'the /24 (the whole VLAN 60 network). Longest prefix match means the more '
          + 'specific route wins, and a /32 is as specific as it gets, so every packet for '
          + 'the gateway went out the wrong interface and died there.',

          'The fix was deleting the gateway entry under System, Gateways, and then running '
          + 'route delete 10.10.60.1, because pulling the entry does not pull the route it '
          + 'already put in the table. Rule now: on a lab router the LAN and the WAN never '
          /* MICHAEL'S OWN LINE, 2026-11-28, added to the end of this
             paragraph. Joined into one sentence; his dictation had a full stop
             after "project", which left "even though" with nothing to attach
             to. */
          + 'get a gateway, only OPT1 points at 10.10.60.1. I rebooted it to make sure it '
          + 'stayed gone. Even though this is more in my cyber range project, it has '
          + 'really been the only routing issue that genuinely stumped me.',
        ],
        seeAlso: { label: 'The AI cyber range', href: '/ai-cyber-range' },
      },
      {
        id: 'now',
        heading: 'Where it is now',
        teaser: 'Configured, and proven on one VLAN. The real devices have not moved yet.',
        body: [
          'The switch side is done. VLANs 20, 30, 40, 50 and 60 exist on core-sw1, tagged '
          /* "saved to flash this time" was a callback to the power-flicker
             paragraph, which came out of Problems on 2026-11-28. With that
             paragraph gone the joke lands on nothing, so it is just saved. */
          + 'up the trunk to the router box, and the config is saved to flash. '
          + 'OPNsense has an interface, a gateway and a DHCP range for each of them, and '
          + 'the rule sets are finished: TRUSTED 8 rules, LAB 7, IOT 6, GUEST 6 and EGRESS '
          + '8, all reviewed line by line.',

          'IOT is the one proven end to end. I put a machine on the access port, it pulled '
          + 'a lease, reached its gateway, reached the internet, and could not touch the '
          + 'house network at all. That is the entire design working in one test.',

          'The honest gap is that the real devices are still sitting on the flat management '
          + 'network. All of this is built and almost none of it has anything on it yet, '
          + 'which means the segmentation on this page is true of the configuration and not '
          + 'yet true of the house. I would rather write that down than let the diagram '
          + 'above imply otherwise.',

          'Next is the access point, then the printers onto IOT, then the same test I ran '
          + 'on IOT run again on LAB, TRUSTED and GUEST. After that, tag everything and '
          + 'drop the native VLAN, which is the hardening step the migration deliberately '
          + 'skipped so that it could happen without locking me out.',
        ],
      },
    ],
    handoff: {
      text: 'The segments are only half of it. What actually runs inside them, the Proxmox '
          + 'cluster, Technitium and the backups, is written up separately.',
      label: 'Documentation',
      href: '/documentation',
    },
  },
  {
    slug: 'discord-server-as-code',
    title: 'Discord Server as Code',
    kind: 'build',
    format: 'article',
    /*
      DRAFTED 2026-11-27 from Projects/Discord Server as Code.md and
      Log/2026-11-27.md.

      SCRUBBED: the repository URL and the GitHub account name are left out,
      and so is the local path, which contains the Windows username. The repo
      is public and linking it is a reasonable thing to want on a portfolio -
      but publishing an account name is an outward decision, so it waits to be
      asked for rather than being made here.

      Also left out: who the server is for. That is a person, not a fact about
      the engineering.
    */
    dateline: 'November 2026',
    /*
      The whole project is one day old, and the dateline says so rather than
      hiding it behind a month. One day from nothing to validated is the most
      surprising true thing about it, so it goes where a reader cannot miss it.

      There is deliberately NO timeline. Every stop would read "Nov 27", and
      the Home Lab's own note on this is right: four milestones all showing the
      same date look like a rendering fault. A timeline is for a thing that
      happened over time; this did not.
    */
    angle: 'One day, start to validated',
    tagline: '[placeholder: one line, in your words - what this project is]',
    facts: [
      { label: 'Terraform' },
      { label: 'GitHub Actions' },
      { label: 'Discord AutoMod' },
      { label: 'No third-party bots' },
    ],
    /*
      An opener rather than a summary, matching the Home Lab after the
      2026-11-27 markup. One sentence, because a lead that says what the page
      is does not need a second one.
    */
    brief: 'This is the build log for a Discord community server defined entirely in '
         + 'code, and for the two things it taught me in the one day it took.',
    sections: [
      {
        id: 'built',
        heading: 'How it was built',
        teaser: 'A few dozen objects and a permission matrix, which is exactly what Terraform is for.',
        /*
          The pipeline is the one thing here a reader cannot get from the
          prose. "Staging is automatic and production is not" takes four lines
          to write and one picture to see - and it is also the thing that was
          wrong at the start of the day, so the drawing is the fix.
        */
        diagram: 'deploy-pipeline',
        body: [
          'A Discord server looks like a product feature. Structurally it is a few dozen '
          + 'objects and a permission matrix: roles, categories, channels, and an allow '
          + 'or deny overwrite for every pairing of the two that means anything. That is '
          + 'the shape Terraform is good at, and it is the shape that is miserable to '
          + 'click through by hand - the permission matrix is where the afternoon goes.',

          'The original ask was for all the usual bots, and the central decision of the '
          + 'project was to use none of them. Inviting a bot is a one-time consent click, '
          + 'which is fine; configuring one happens in that bot’s own web dashboard, '
          + 'which is not. There is no public write API for it, so that configuration '
          + 'cannot be reviewed, diffed or restored - and it quietly becomes the real '
          + 'source of truth for how the server behaves, sitting outside the repository '
          + 'that claims to define it.',

          'What people install those bots for turned out to be native now, and native '
          + 'means it is in the Discord API and therefore in Terraform. Automated '
          + 'moderation is AutoMod. Reaction roles are Guild Onboarding prompts. The '
          + 'welcome message is the Welcome Screen. Muting someone is a native timeout. '
          + 'So the moderation policy is a file in the repository, it runs server-side at '
          + 'Discord with nothing to go offline, and there is no dashboard to lose access '
          + 'to. The costs are real and were accepted: no levelling, and no music bot, '
          + 'which genuinely needs a third party and holds no configuration anyway.',

          'One side effect worth keeping. AutoMod’s preset trigger uses Discord’s own '
          + 'maintained wordsets for profanity, sexual content and slurs, so the '
          + 'repository never has to contain a list of slurs. The only keyword list that '
          + 'is ours is the scam one, because no preset covers "free nitro" phishing.',

          'The code is one module called by two environment roots, and the two '
          + 'environments differ in four values: the server ID, the name, and two '
          + 'community flags. State lives in HCP Terraform, one workspace each, in local '
          + 'execution mode so the bot token stays in the repository’s secrets instead '
          + 'of being copied into a second service. The block that names the organisation '
          + 'and workspace is deliberately empty and filled from environment variables, so '
          + 'no account identifiers are committed.',

          'Channels are written out as individually named resources rather than generated '
          + 'from a list. That is a deliberate non-abstraction: the interesting content of '
          + 'a Discord server is how channels relate to roles, and a channel factory hides '
          + 'exactly that. The loop is used in one file, the permissions, where the '
          + 'repetition is genuine. The rule it is written down under: loop when items '
          + 'differ only in identity, write it out when they differ in meaning.',
        ],
      },
      {
        id: 'problems',
        heading: 'Problems we ran into',
        teaser: 'Two of them were research findings, and both were worth more than the code.',
        body: [
          'There is no official Terraform provider for Discord, so the first real task was '
          + 'choosing between five community ones. The most downloaded by a factor of 270 '
          + 'is archived and marked discontinued. The registry still serves it with no '
          + 'warning on the page, and Pulumi had already delisted their bridged copy of '
          + 'it - so the only signal most people would ever see was the download count, '
          + 'and the download count was pointing at a dead project. The one chosen instead '
          + 'is seven weeks old with a single star, which is a worse number and a better '
          + 'decision, and it is pinned exactly, locked, watched by Dependabot, and has a '
          + 'named fallback written down.',

          'The second finding was a hole in our own pipeline. Production was gated behind '
          + 'a required reviewer, which is the correct way to do it and which was '
          + 'configured correctly. It is also a feature that only works on public '
          + 'repositories on the free plan, and the repository was private at the time - '
          + 'so the gate was being ignored silently, with no warning anywhere in the '
          + 'interface, and a merge would have applied straight to the live server '
          + 'unattended. It was replaced with a manually dispatched run that makes the '
          + 'operator type the word APPLY. A safety control that is not tested is a '
          + 'belief, not a control.',

          'The validator earned its place by catching a real bug before anything ran: an '
          + 'onboarding option that granted neither a role nor a channel. The provider was '
          + 'right to refuse it and the option was redundant, because an optional prompt '
          + 'already makes declining expressible. The twenty-eight permission constants '
          + 'were a similar risk and were checked the same way - evaluated through the '
          + 'console rather than trusted, because they were written from memory and a typo '
          + 'in one would have failed at apply time against a live server rather than at '
          + 'validate.',

          'And one piece of friction worth recording because it shaped the work: the '
          + 'GitHub command line tool could not be installed at all. The package manager '
          + 'ships it as an installer that machine policy blocks outright. Terraform and '
          + 'the linter were both fine, because both are just archives. The repository was '
          + 'made in a browser instead and the secrets were added by hand.',
        ],
      },
      {
        id: 'now',
        heading: 'Where it is now',
        teaser: 'Validated, not applied. Discord has never seen any of it.',
        body: [
          'Fifty-one files and about two thousand nine hundred lines: one module, two '
          + 'environment roots, three workflows, six decision records, three runbooks, and '
          + 'a file stating plainly what is not in the code. Validation passes in all '
          + 'three directories, formatting and linting are clean, and every commit was '
          + 'secret-scanned before anything left the machine.',

          'The honest limit is that none of this has been applied. It is schema-correct '
          + 'and Discord has not accepted a single value of it yet, which is a different '
          + 'claim and a much weaker one. It is blocked on three things that are all '
          + 'mine to do: a bot token, an account for the state backend, and the two server '
          + 'IDs, which are still placeholders.',

          'The other gaps, in order. Branch protection is available now that the '
          + 'repository is public, but it is not switched on - the checks have to run once '
          + 'first, which means opening the first pull request. Staging cannot test the '
          + 'onboarding flow or the welcome screen, because both need Community enabled '
          + 'and a server built to be thrown away has to re-qualify for it every time. And '
          + 'the bot has to hold administrator, which is not laziness: Discord refuses to '
          + 'let a bot grant a permission through a channel overwrite that it does not '
          + 'itself hold. That makes the token the most sensitive thing in the project.',

          'Five things in this project cannot be automated, and they are written down '
          + 'because they are the entire reason the bootstrap runbook exists. A bot cannot '
          + 'create a server, so Terraform adopts one that already exists. Inviting the bot '
          + 'is a consent click. Its role has to be dragged to the top by hand, because a '
          + 'bot cannot position a role above itself - and the failure, when you forget, is '
          + 'a permissions error that does not mention dragging anything. Enabling '
          + 'Community needs a human to accept a checklist. And the administrator grant is '
          + 'a click.',

          'Next: open the first pull request so the checks run, turn on branch protection, '
          + 'then get a token and find out how much of this Discord actually accepts.',
        ],
      },
    ],
  },
];

/** The Documentation panel and the route both read from one list. */
export const writeupBySlug = new Map(writeups.map((p) => [p.slug, p]));
