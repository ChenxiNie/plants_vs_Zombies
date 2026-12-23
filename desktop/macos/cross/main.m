#ifdef ZIG_CROSS
#import "Mac.h"
#else
#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
#endif

@interface Game : NSObject
@end

@implementation Game
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)app { return YES; }
- (void)applicationDidFinishLaunching:(id)notification {
    NSApplication *app = [NSApplication sharedApplication];
    NSMenu *bar = [NSMenu new];
    NSMenuItem *item = [NSMenuItem new];
    NSMenu *menu = [NSMenu new];
    [bar addItem:item];
    [item setSubmenu:menu];
    [menu addItemWithTitle:@"退出倭瓜来袭！" action:@selector(terminate:) keyEquivalent:@"q"];
    [app setMainMenu:bar];
    NSRect screen = [[NSScreen mainScreen] visibleFrame];
    double width = screen.size.width * .94;
    if (width > 1280) width = 1280;
    if (width > (screen.size.height - 44)*16/9) width = (screen.size.height - 44)*16/9;
    NSRect frame = {{0, 0}, {width, width * 9 / 16}};
    NSWindow *window = [[NSWindow alloc] initWithContentRect:frame styleMask:15 backing:2 defer:NO];
    [window setTitle:@"倭瓜来袭！"];
    [window setContentMinSize:(NSSize){720,405}];
    [window setReleasedWhenClosed:NO];
    WKWebView *view = [[WKWebView alloc] initWithFrame:frame configuration:[WKWebViewConfiguration new]];
    [window setContentView:view];
    [window center];
    [window makeKeyAndOrderFront:nil];
    [app activateIgnoringOtherApps:YES];
    NSURL *root = [[[NSBundle mainBundle] resourceURL] URLByAppendingPathComponent:@"web"];
    [view loadFileURL:[root URLByAppendingPathComponent:@"index.html"] allowingReadAccessToURL:root];
}
@end

int main(void) {
    @autoreleasepool {
        NSApplication *app = [NSApplication sharedApplication];
        [app setActivationPolicy:0];
        [app setDelegate:[Game new]];
        [app run];
    }
    return 0;
}
