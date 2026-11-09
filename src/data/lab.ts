/*
  Lab-style instructions panel. DRAFT: the user rewrites all text.
  Facts below come from the vault (Homelab As-Built, 2026-11-07 log); keep them true when editing.

  Inline tokens (rendered by LabPanel.astro, wired up in scripts/lab.ts):
    <b>…</b>                 bold
    {win:ubuntu|Ubuntu}      blue link with a monitor icon; flashes that window (ubuntu, ps, cmd, claude, putty)
    {key:load|Load}          boxed key chip that presses that button (load, open, cad)
    {type:recruiter}         "T recruiter" autotype chip: selects + loads that session
    {tab:resources|Resources} link that switches this pane's tab
  `auto` = the step ticks itself when the visitor does that action.
  `tip`  = grey callout with a lightbulb under the step.
*/
export type Step = { auto: string; text: string; tip?: string; more?: string };
export type Page = { heading: string; intro?: string[]; steps: Step[] };

export const lab = {
  title: '00: Exploring the HouTech Lab Environment',
  minutes: 59,
  pages: [
    {
      heading: 'Connect to your session',
      intro: [
        'This desk is a lab built from my real home lab. Every window on it replays something I actually ran.',
        'You will usually use one of the saved sessions, such as <b>Recruiter</b> or <b>Student</b>. Each one signs in with the public key <b>houtech-visitor</b> (no passwords to remember, and good security practice).',
        'Nothing you click here touches a real server. Explore freely.',
      ],
      steps: [
        {
          auto: 'win-putty',
          text: 'Windows on this desk may be accessed by selecting the link in the instructions. For example, to find the session window, you would click on the following link: {win:putty|HouTech Configuration}',
          tip: 'Windows may also be found by looking at the desk behind this pane, or from the {tab:resources|Resources} tab.',
        },
        {
          auto: 'resources',
          text: 'Click the {tab:resources|Resources} tab. It lists every saved session on this desk, with its username and key.',
        },
        {
          auto: 'select',
          text: 'In the {win:putty|HouTech Configuration} window, under <b>Saved Sessions</b>, select the session that fits you. Or click the icon preceding a username to autotype it: {type:recruiter}',
          tip: 'Not sure which one? <b>Recruiter</b> is the short version. <b>Fellow Homelabber</b> has all the configs.',
        },
        {
          auto: 'load',
          text: 'Click {key:load|Load}. Your username appears in <b>Host Name</b> and the port stays <b>22</b> (SSH).',
          more: 'Switch <b>Connection type</b> to <b>Serial</b> and the fields change to <b>Serial line</b> and <b>Speed</b>, just like real PuTTY when you plug a console cable into a switch.',
        },
        {
          auto: 'open',
          text: 'Press <b>ENTER</b> or click {key:open|Open} to connect.',
        },
      ],
    },
    {
      heading: 'Explore the desk',
      intro: [
        'Each window below is a real moment from building my lab. Select a window to highlight it on the desk.',
      ],
      steps: [
        {
          auto: 'win-ubuntu',
          text: 'Select the {win:ubuntu|Ubuntu} window. It opens an SSH session to <b>pve</b>, one of three Proxmox VE 9.2 nodes in my cluster <b>HouTech</b>, and checks quorum.',
          tip: 'Fact: three nodes need two votes for quorum, so any one node can go down and the cluster stays up.',
        },
        {
          auto: 'win-ps',
          text: 'Select the {win:ps|Windows PowerShell} window. It reads the saved config from my core switch, an Allied Telesis AT-9924T: VLANs 20 TRUSTED, 30 LAB, 40 IOT and 50 GUEST.',
          tip: '<b>Tagged</b> = many VLANs share one cable (a trunk, here port 21 to the router). <b>Untagged</b> = one VLAN for one device (an access port).',
        },
        {
          auto: 'win-cmd',
          text: 'Select the {win:cmd|Command Prompt} window. A device on the IOT VLAN cannot ping the DNS server, but its DNS lookups still work.',
          tip: 'That is the firewall doing its job: IoT devices may ask for DNS on port 53 and nothing else.',
        },
        {
          auto: 'win-claude',
          text: 'Select the {win:claude|Claude Code} window. It traces a failed 3D print to the wrong filament profile, then fixes the slicer default so it cannot happen again.',
          tip: 'How I use AI: it finds and explains, I decide and verify. Every fix gets checked against something that already worked.',
        },
        {
          auto: 'cad',
          text: 'Send {key:cad|Ctrl+Alt+Delete} to replay the desk from the start.',
        },
      ],
    },
  ] as Page[],
  help: [
    '<b>What is this?</b> The landing page of houtech.com, built to look like a desk in a virtual lab. The consoles replay real work from my home lab.',
    '<b>Keyboard:</b> Tab to the Saved Sessions list, use the arrow keys to pick a session, then press Enter to connect.',
    '<b>In a hurry?</b> Skip the lab and go straight to a session:',
  ],
};
