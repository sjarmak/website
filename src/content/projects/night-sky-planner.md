---
title: Night Sky Planner
domain: science
summary: Find what clears the trees before the clouds roll in. Plan a night with a NexStar 6SE, follow the finder charts and log what you see.
role: Creator
repo: https://github.com/sjarmak/night-sky-planner
tech: [iOS, Swift, JavaScript, Python]
order: 26
tags: [astronomy, side-project]
---

<figure class="auto-grid" style="--grid-min: min(100%, 16rem); align-items: center">
  <video controls playsinline preload="metadata" aria-label="Night Sky Planner: find the Owl Cluster, build a run and log the observation" poster="/night-sky-planner/tonight.jpg" width="780" height="1688" style="width: min(100%, 20rem); height: auto; margin-inline: auto; border-radius: var(--radius-l)">
    <source src="/night-sky-planner/tour.mp4" type="video/mp4">
  </video>
  <figcaption class="stack">
    <p class="kicker">A night with the Owl Cluster</p>
    <p><strong>0:00 · Pick a time.</strong> Compare clear hours with the path of the cluster above your tree line.</p>
    <p><strong>0:10 · Check the view.</strong> Switch from a 16 mm eyepiece to an 8 mm one, then follow the finder chart from Navi.</p>
    <p><strong>0:19 · Build a run.</strong> Turn the ranked targets into a schedule. At the telescope, switch to red light and tap “Seen it” to add the cluster to your log.</p>
    <p class="secondary">Recorded in the mobile web interface with a sample observing site and forecast.</p>
    <a href="#sideload">Install on iPhone ↓</a>
  </figcaption>
</figure>

The iPhone app keeps your plans on the phone and needs no server. In **My sky**, save the spot where you set up. Start with a tree line from USGS lidar where coverage is available, then point the camera along the skyline to mark the branches and roofs the survey missed.

<h2 id="sideload">Sideload Night Sky on iPhone</h2>

You’ll need an iPhone running iOS 17 or later, a Mac with [Xcode](https://developer.apple.com/xcode/) and an Apple Account. You can install directly from the source without a paid developer membership.

1. [Download the project ZIP](https://github.com/sjarmak/night-sky-planner/archive/refs/heads/main.zip) and unzip it. Keep the folder together so Xcode can find the sky charts and survey data. Open `ios/NightSky.xcodeproj`.
2. In **Xcode → Settings → Accounts**, sign in. Select the **NightSky** target, open **Signing & Capabilities**, leave automatic signing on and choose your team. Give the app a unique bundle identifier, such as `com.yourname.nightsky`.
3. Connect and unlock your iPhone. Trust the Mac if prompted, then select the phone as the run destination. If asked, enable **Settings → Privacy & Security → Developer Mode** on the phone, restart and confirm.
4. Press **⌘R** in Xcode. If iOS asks you to trust the developer, go to **Settings → General → VPN & Device Management**, trust your own account and open **Night Sky**.

With a [free Personal Team](https://developer.apple.com/support/compare-memberships/), signing expires after seven days. Reconnect the phone and run the same project again with the same bundle identifier.

Prefer a browser? [Run the planner on your own server](https://github.com/sjarmak/night-sky-planner#start-it). The web and iPhone versions keep separate plans.
