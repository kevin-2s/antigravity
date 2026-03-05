import UIKit
import Foundation

class AvatarView: UIView {
    
    @objc var name: String = "" {
        didSet {
            self.setNeedsDisplay()
        }
    }
    
    override init(frame: CGRect) {
        super.init(frame: frame)
        self.backgroundColor = .clear
    }
    
    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }
    
    override func draw(_ rect: CGRect) {
        guard let context = UIGraphicsGetCurrentContext() else { return }
        
        let cx = rect.width / 2.0
        let cy = rect.height / 2.0
        let radius = min(rect.width, rect.height) / 2.0
        
        let initials = calculateInitials(name)
        let bgColor = calculateColor(name)
        
        context.setFillColor(bgColor.cgColor)
        context.addArc(center: CGPoint(x: cx, y: cy), radius: radius, startAngle: 0, endAngle: .pi * 2, clockwise: true)
        context.fillPath()
        
        let paragraphStyle = NSMutableParagraphStyle()
        paragraphStyle.alignment = .center
        
        let attributes: [NSAttributedString.Key: Any] = [
            .font: UIFont.boldSystemFont(ofSize: radius * 0.8),
            .foregroundColor: UIColor.white,
            .paragraphStyle: paragraphStyle
        ]
        
        let attributedString = NSAttributedString(string: initials, attributes: attributes)
        
        let textSize = attributedString.size()
        let textRect = CGRect(x: cx - textSize.width / 2, y: cy - textSize.height / 2, width: textSize.width, height: textSize.height)
        
        attributedString.draw(in: textRect)
    }
    
    private func calculateInitials(_ name: String) -> String {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.isEmpty { return "" }
        let components = trimmed.components(separatedBy: .whitespacesAndNewlines).filter { !$0.isEmpty }
        if components.count >= 2 {
            let first = components[0].first?.uppercased() ?? ""
            let second = components[1].first?.uppercased() ?? ""
            return "\(first)\(second)"
        } else {
            let word = components[0]
            if word.count >= 2 {
                let first = word[word.startIndex].uppercased()
                let second = word[word.index(after: word.startIndex)].uppercased()
                return "\(first)\(second)"
            } else {
                return word.uppercased()
            }
        }
    }
    
    private func calculateColor(_ name: String) -> UIColor {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.isEmpty { return UIColor.gray }
        let hash = abs(trimmed.hashValue)
        let colors: [UIColor] = [
            UIColor(red: 229/255, green: 115/255, blue: 115/255, alpha: 1),
            UIColor(red: 240/255, green: 98/255, blue: 146/255, alpha: 1),
            UIColor(red: 186/255, green: 104/255, blue: 200/255, alpha: 1),
            UIColor(red: 149/255, green: 117/255, blue: 205/255, alpha: 1),
            UIColor(red: 121/255, green: 134/255, blue: 203/255, alpha: 1),
            UIColor(red: 100/255, green: 181/255, blue: 246/255, alpha: 1),
            UIColor(red: 79/255, green: 195/255, blue: 247/255, alpha: 1),
            UIColor(red: 77/255, green: 208/255, blue: 225/255, alpha: 1),
            UIColor(red: 77/255, green: 182/255, blue: 172/255, alpha: 1),
            UIColor(red: 129/255, green: 199/255, blue: 132/255, alpha: 1),
            UIColor(red: 174/255, green: 213/255, blue: 129/255, alpha: 1),
            UIColor(red: 255/255, green: 138/255, blue: 101/255, alpha: 1)
        ]
        return colors[hash % colors.count]
    }
}
