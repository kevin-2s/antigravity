package com.taskdashboard

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.view.View
import kotlin.math.abs

class AvatarView(context: Context) : View(context) {
    private var name: String = ""
    private var initials: String = ""
    private var bgColor: Int = Color.GRAY
    
    private val paintBackground = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }
    
    private val paintText = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.WHITE
        textAlign = Paint.Align.CENTER
        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
    }

    fun setName(newName: String?) {
        this.name = newName ?: ""
        this.initials = calculateInitials(this.name)
        this.bgColor = calculateColor(this.name)
        paintBackground.color = this.bgColor
        invalidate()
    }

    private fun calculateInitials(name: String): String {
        if (name.isBlank()) return ""
        val parts = name.trim().split(Regex("\\s+"))
        return if (parts.size >= 2) {
            "${parts[0].first().uppercaseChar()}${parts[1].first().uppercaseChar()}"
        } else {
            val first = parts[0]
            if (first.length >= 2) {
                "${first[0].uppercaseChar()}${first[1].uppercaseChar()}"
            } else {
                first[0].uppercaseChar().toString()
            }
        }
    }

    private fun calculateColor(name: String): Int {
        if (name.isBlank()) return Color.GRAY
        val hash = name.hashCode()
        // Simple distinct colors
        val colors = intArrayOf(
            Color.parseColor("#E57373"),
            Color.parseColor("#F06292"),
            Color.parseColor("#BA68C8"),
            Color.parseColor("#9575CD"),
            Color.parseColor("#7986CB"),
            Color.parseColor("#64B5F6"),
            Color.parseColor("#4FC3F7"),
            Color.parseColor("#4DD0E1"),
            Color.parseColor("#4DB6AC"),
            Color.parseColor("#81C784"),
            Color.parseColor("#AED581"),
            Color.parseColor("#FF8A65")
        )
        return colors[abs(hash) % colors.size]
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = width / 2f
        val cy = height / 2f
        val radius = minOf(width, height) / 2f

        canvas.drawCircle(cx, cy, radius, paintBackground)

        // Calculate text size and draw
        paintText.textSize = radius * 0.8f
        val textY = cy - (paintText.descent() + paintText.ascent()) / 2
        canvas.drawText(initials, cx, textY, paintText)
    }
}
