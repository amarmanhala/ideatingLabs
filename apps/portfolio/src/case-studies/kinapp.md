## The problem

When you live away from home, the time difference quietly changes what you share with the people you love. For immigrants and anyone living far from their parents, family, or friends, a free moment after work might be the middle of the night back home. Birthdays start while you’re asleep. A parent’s morning appointment might already be over by the time you remember to check in.

It’s easy enough to look up a time once. The friction comes back every time you want to act on it. I wanted one place to see what time it is for someone and remember to reach out when the moment is right.

## What KinApp does

KinApp combines a world clock with reminders. You choose the city that feels like home, and the app shows its current time above the things you want to remember. If you live in Toronto and want to call your parents at 7 PM in Amritsar, you can schedule the reminder in Amritsar time. KinApp handles the conversion. The same setup works in reverse for a parent in Amritsar following Toronto.

## Screens

## Design engineering

I've always loved how Apple's own apps feel. For KinApp, I kept the native SwiftUI sheets, lists, and pickers because they're familiar, well tested, and responsive. A simple layout and a touch of brand color give the app its own character while keeping the hometown clock and reminders easy to scan.

I saved most of the color for the sky. SwiftUI draws it on-device with Canvas and gradients that change with the time back home. Morning, afternoon, evening, and night each look different, so you can tell where someone is in their day before you read the clock. Long reminder titles wrap so the whole task stays visible, and in landscape the clock and reminders sit side by side.

I chose different haptics for different actions so the feedback matches what you just did. Everyday reminders use iOS notifications with actions you can take right from the alert. When a reminder needs your attention at a specific moment, you can mark it urgent and iOS will deliver it as an alarm.

I also wanted KinApp to be useful without going through its main screen. A WidgetKit widget puts hometown and local time side by side. You can start a reminder from Control Center or by pressing and holding the KinApp icon, and App Intents make quick actions available in Shortcuts.

## Process and tools

### From a question to a plan

I spent a week building KinApp. I started with ![](/case-studies/tools/chatgpt.webp) ChatGPT to think through a moment I knew well. I’d have time to call home and realize it was already too late there. Talking through that moment helped me settle on a hometown clock paired with reminders I could schedule in either time zone.

I took that idea into ![](/case-studies/tools/codex.webp) Codex and drafted a plan. I revised it until each step gave me something concrete to try on my phone. The clock came first, followed by choosing a city and scheduling a reminder in either time zone.

### Build a feature, try it on the phone

I created the project in ![](/case-studies/tools/xcode.webp) Xcode with ![](/case-studies/tools/swiftui.png) SwiftUI for the interface and ![](/case-studies/tools/swiftdata.png) SwiftData for local storage, with private ![](/case-studies/tools/icloud.png) iCloud sync configured for the release build. Once the project was set up, I initialized it in Codex and worked through the plan one feature at a time.

Between changes, I ran ![](/case-studies/tools/terminal.webp) command-line builds and tried each feature on my ![](/case-studies/tools/iphone.webp) iPhone Air. That’s where I caught a blank frame on launch and a widget that showed the same time for both cities. I prepared the clock preview behind the launch wordmark and gave the widget separate formatters for hometown and local time. Then I tried both flows again.

### The Codex skills I used

- **SwiftUI UI Patterns** helped shape the clock, reminder rows, and sheets.
- **SwiftUI View Refactor** guided how I split larger views into smaller pieces.
- **SwiftUI Performance Audit** helped me trace which parts of the interface had to redraw as the clock updated.
- **iOS App Intents** guided how I exposed quick actions through Shortcuts and system controls.

### The last pass

I worked through the test cases with Codex, including time-zone conversions, reminder behavior, and localization. I also checked notification actions on my iPhone by expanding the alerts the way someone would when a reminder came in.

I’m getting KinApp ready for the App Store. I hope it helps you find a better moment to call someone back home.
