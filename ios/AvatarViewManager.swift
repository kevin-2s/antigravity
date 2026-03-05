import Foundation
import UIKit

@objc(AvatarViewManager)
class AvatarViewManager: RCTViewManager {
    override func view() -> UIView! {
        return AvatarView()
    }
    
    override class func requiresMainQueueSetup() -> Bool {
        return true
    }
}
