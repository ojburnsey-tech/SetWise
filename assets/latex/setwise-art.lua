local ____modules = {}
local ____moduleCache = {}
local ____originalRequire = require
local function require(file, ...)
    if ____moduleCache[file] then
        return ____moduleCache[file].value
    end
    if ____modules[file] then
        local module = ____modules[file]
        local value = nil
        if (select("#", ...) > 0) then value = module(...) else value = module(file) end
        ____moduleCache[file] = { value = value }
        return value
    else
        if ____originalRequire then
            return ____originalRequire(file)
        else
            error("module '" .. file .. "' not found")
        end
    end
end
____modules = {
["src.lib.designs.art"] = function(...) 
local function __TS__NumberToFixed(self, fractionDigits)
    if math.abs(self) >= 1e+21 or self ~= self then
        return tostring(self)
    end
    local f = math.floor(fractionDigits or 0)
    if f < 0 or f > 99 then
        error("toFixed() digits argument must be between 0 and 99", 0)
    end
    return string.format(
        ("%." .. tostring(f)) .. "f",
        self
    )
end
local function __TS__Number(value)
    local valueType = type(value)
    if valueType == "number" then
        return value
    elseif valueType == "string" then
        local numberValue = tonumber(value)
        if numberValue then
            return numberValue
        end
        if value == "Infinity" then
            return math.huge
        end
        if value == "-Infinity" then
            return -math.huge
        end
        local stringWithoutSpaces = string.gsub(value, "%s", "")
        if stringWithoutSpaces == "" then
            return 0
        end
        return 0 / 0
    elseif valueType == "boolean" then
        return value and 1 or 0
    else
        return 0 / 0
    end
end
local function __TS__ArrayMap(self, callbackfn, thisArg)
    local result = {}
    for i = 1, #self do
        result[i] = callbackfn(thisArg, self[i], i - 1, self)
    end
    return result
end
local ____exports = {}
local function at(____, value)
    return __TS__Number(__TS__NumberToFixed(value, 2))
end
function ____exports.point(self, cx, cy, r, turn)
    local angle = (turn - 0.25) * math.pi * 2
    return {
        at(
            nil,
            cx + r * math.cos(angle)
        ),
        at(
            nil,
            cy + r * math.sin(angle)
        )
    }
end
function ____exports.arc(self, cx, cy, r, from, to)
    local steps = math.max(
        1,
        math.ceil((to - from) * 8)
    )
    local each = (to - from) / steps
    local reach = 4 / 3 * math.tan(each * math.pi / 2) * r
    local out = ""
    do
        local i = 0
        while i < steps do
            local a, b = from + each * i, from + each * (i + 1)
            local ____temp_0 = {
                ____exports.point(
                    nil,
                    cx,
                    cy,
                    r,
                    a
                ),
                ____exports.point(
                    nil,
                    cx,
                    cy,
                    r,
                    b
                )
            }
            local x1 = ____temp_0[1][1]
            local y1 = ____temp_0[1][2]
            local x2 = ____temp_0[2][1]
            local y2 = ____temp_0[2][2]
            local t1, t2 = table.unpack(
                __TS__ArrayMap(
                    {a, b},
                    function(____, turn) return turn * math.pi * 2 end
                ),
                1,
                2
            )
            out = out .. ((((((((((" C" .. tostring(at(
                nil,
                x1 + math.cos(t1) * reach
            ))) .. " ") .. tostring(at(
                nil,
                y1 + math.sin(t1) * reach
            ))) .. " ") .. tostring(at(
                nil,
                x2 - math.cos(t2) * reach
            ))) .. " ") .. tostring(at(
                nil,
                y2 - math.sin(t2) * reach
            ))) .. " ") .. tostring(x2)) .. " ") .. tostring(y2)
            i = i + 1
        end
    end
    return out
end
function ____exports.circle(self, cx, cy, r)
    local x, y = table.unpack(
        ____exports.point(
            nil,
            cx,
            cy,
            r,
            0
        ),
        1,
        2
    )
    return (((("M" .. tostring(x)) .. " ") .. tostring(y)) .. ____exports.arc(
        nil,
        cx,
        cy,
        r,
        0,
        1
    )) .. " Z"
end
function ____exports.wedge(self, cx, cy, r, from, to)
    if to - from > 0.999 then
        return ____exports.circle(nil, cx, cy, r)
    end
    local x, y = table.unpack(
        ____exports.point(
            nil,
            cx,
            cy,
            r,
            from
        ),
        1,
        2
    )
    return (((((((("M" .. tostring(cx)) .. " ") .. tostring(cy)) .. " L") .. tostring(x)) .. " ") .. tostring(y)) .. ____exports.arc(
        nil,
        cx,
        cy,
        r,
        from,
        to
    )) .. " Z"
end
function ____exports.artSvg(self, art, letters)
    if letters == nil then
        letters = {}
    end
    local shapes = __TS__ArrayMap(
        art.shapes,
        function(____, s) return ((((("<path d=\"" .. s.d) .. "\" fill=\"") .. (s.fill or "none")) .. "\"") .. (s.stroke and ((((" stroke=\"" .. s.stroke) .. "\" stroke-width=\"") .. tostring(s.width or 1)) .. "\"") .. (s.dash and (" stroke-dasharray=\"" .. s.dash) .. "\"" or "") or "")) .. "/>" end
    )
    local text = __TS__ArrayMap(
        letters,
        function(____, d, i)
            local ____d_3 = d
            local ____opt_1 = art.letters
            return ((("<path d=\"" .. ____d_3) .. "\" fill=\"") .. (____opt_1 and ____opt_1[i + 1].fill or "#000000")) .. "\"/>"
        end
    )
    return (((((((((("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"" .. tostring(art.width)) .. "\" height=\"") .. tostring(art.height)) .. "\" viewBox=\"0 0 ") .. tostring(art.width)) .. " ") .. tostring(art.height)) .. "\">") .. table.concat(shapes, "")) .. table.concat(text, "")) .. "</svg>"
end
____exports.box = function(____, x, y, w, h) return ((((((((((((((("M" .. tostring(at(nil, x))) .. " ") .. tostring(at(nil, y))) .. " L") .. tostring(at(nil, x + w))) .. " ") .. tostring(at(nil, y))) .. " L") .. tostring(at(nil, x + w))) .. " ") .. tostring(at(nil, y + h))) .. " L") .. tostring(at(nil, x))) .. " ") .. tostring(at(nil, y + h))) .. " Z" end
____exports.line = function(____, x1, y1, x2, y2) return (((((("M" .. tostring(at(nil, x1))) .. " ") .. tostring(at(nil, y1))) .. " L") .. tostring(at(nil, x2))) .. " ") .. tostring(at(nil, y2)) end
____exports.curve = function(____, x1, y1, x2, y2, x, y) return ((((((((((" C" .. tostring(at(nil, x1))) .. " ") .. tostring(at(nil, y1))) .. " ") .. tostring(at(nil, x2))) .. " ") .. tostring(at(nil, y2))) .. " ") .. tostring(at(nil, x))) .. " ") .. tostring(at(nil, y)) end
function ____exports.scatter(self, seed)
    local value = math.sin(seed * 12.9898) * 43758.5453
    return value - math.floor(value)
end
function ____exports.paperTotalOf(self, o)
    local total = 0
    for ____, q in ipairs(o.questions) do
        total = total + q.marks
    end
    return math.max(1, total)
end
return ____exports
 end,
["src.lib.designs.constellation.art"] = function(...) 
local ____exports = {}
local ____art = require("src.lib.designs.art")
local box = ____art.box
local circle = ____art.circle
local line = ____art.line
local point = ____art.point
local scatter = ____art.scatter
____exports.NIGHT = "#141B4D"
____exports.GOLD = "#F7D774"
local FAINT = "#7C86C9"
local function star(self, x, y, r, points)
    local d = ""
    do
        local i = 0
        while i < points * 2 do
            local px, py = table.unpack(
                point(
                    nil,
                    x,
                    y,
                    i % 2 == 0 and r or r * 0.34,
                    i / (points * 2)
                ),
                1,
                2
            )
            d = d .. (((i == 0 and "M" or " L") .. tostring(px)) .. " ") .. tostring(py)
            i = i + 1
        end
    end
    return d .. " Z"
end
local function places(self, o, x, y, w, h)
    local count = #o.questions
    local out = {}
    do
        local i = 0
        while i < count do
            local along = count == 1 and 0.5 or i / (count - 1)
            local wave = math.sin(i * 2.15 + 0.9) * 0.36 + (scatter(nil, i * 3 + o.questions[i + 1].marks) - 0.5) * 0.24
            out[#out + 1] = {x = x + w * along, y = y + h * (0.5 + wave)}
            i = i + 1
        end
    end
    return out
end
function ____exports.sky(self, o, width, height, top)
    local shapes = {{
        d = box(
            nil,
            0,
            0,
            width,
            height
        ),
        fill = ____exports.NIGHT
    }}
    local letters = {}
    local dust = ""
    local bright = ""
    do
        local i = 1
        while i < 190 do
            local d = circle(
                nil,
                scatter(nil, i) * width,
                scatter(nil, i + 500) * height,
                0.35 + scatter(nil, i + 900) * 0.75
            ) .. " "
            if i % 6 == 0 then
                bright = bright .. d
            else
                dust = dust .. d
            end
            i = i + 1
        end
    end
    shapes[#shapes + 1] = {d = dust, fill = FAINT}
    shapes[#shapes + 1] = {d = bright, fill = "#FFFFFF"}
    local at = places(
        nil,
        o,
        74,
        top,
        width - 148,
        height - top - 40
    )
    local most = 1
    for ____, q in ipairs(o.questions) do
        most = math.max(most, q.marks)
    end
    local joined = ""
    do
        local i = 1
        while i < #at do
            joined = joined .. line(
                nil,
                at[i].x,
                at[i].y,
                at[i + 1].x,
                at[i + 1].y
            ) .. " "
            i = i + 1
        end
    end
    if joined ~= "" then
        shapes[#shapes + 1] = {d = joined, stroke = "#AEB6EA", width = 1}
    end
    do
        local i = 0
        while i < #at do
            local r = 8 + 13 * math.sqrt(o.questions[i + 1].marks / most)
            shapes[#shapes + 1] = {
                d = circle(nil, at[i + 1].x, at[i + 1].y, r * 0.8),
                fill = ____exports.NIGHT
            }
            shapes[#shapes + 1] = {
                d = star(
                    nil,
                    at[i + 1].x,
                    at[i + 1].y,
                    r,
                    8
                ),
                fill = ____exports.GOLD
            }
            letters[#letters + 1] = {
                x = at[i + 1].x,
                y = at[i + 1].y + r + 14,
                text = tostring(i + 1),
                size = 13,
                fill = "#FFFFFF",
                heavy = true
            }
            i = i + 1
        end
    end
    return {width = width, height = height, shapes = shapes, letters = letters}
end
function ____exports.chart(self, o, number, width, height)
    local shapes = {{
        d = box(
            nil,
            0,
            0,
            width,
            height
        ),
        fill = ____exports.NIGHT
    }}
    local at = places(
        nil,
        o,
        11,
        6,
        width - 22,
        height - 12
    )
    local joined = ""
    do
        local i = 1
        while i < #at do
            joined = joined .. line(
                nil,
                at[i].x,
                at[i].y,
                at[i + 1].x,
                at[i + 1].y
            ) .. " "
            i = i + 1
        end
    end
    if joined ~= "" then
        shapes[#shapes + 1] = {d = joined, stroke = FAINT, width = 0.8}
    end
    do
        local i = 0
        while i < #at do
            if i + 1 ~= number then
                shapes[#shapes + 1] = {
                    d = circle(nil, at[i + 1].x, at[i + 1].y, 1.7),
                    fill = "#FFFFFF"
                }
            end
            i = i + 1
        end
    end
    if number <= #at then
        shapes[#shapes + 1] = {
            d = star(
                nil,
                at[number].x,
                at[number].y,
                9,
                8
            ),
            fill = ____exports.GOLD
        }
    end
    return {width = width, height = height, shapes = shapes}
end
return ____exports
 end,
["src.lib.designs.crossword.art"] = function(...) 
local function __TS__StringPosition(position, length)
    if position ~= position then
        return 0
    end
    if position >= length then
        return length
    end
    if position <= -length then
        return -length
    end
    return position >= 0 and math.floor(position) or math.ceil(position)
end
local function __TS__StringSlice(self, start, ____end)
    start = start == nil and 0 or __TS__StringPosition(start, #self)
    if ____end ~= nil then
        ____end = __TS__StringPosition(____end, #self)
    end
    if start >= 0 then
        start = start + 1
    end
    if ____end ~= nil and ____end < 0 then
        ____end = ____end - 1
    end
    return string.sub(self, start, ____end)
end
local function __TS__StringCharAt(self, pos)
    pos = __TS__StringPosition(pos, #self)
    if pos < 0 then
        return ""
    end
    return string.sub(self, pos + 1, pos + 1)
end
local ____exports = {}
local ____art = require("src.lib.designs.art")
local box = ____art.box
local scatter = ____art.scatter
local function layWords(self, words, across)
    local placed = {}
    local row = 1
    local column = 1
    do
        local i = 0
        while i < #words do
            local word = __TS__StringSlice(words[i + 1], 0, across - 2)
            if column > 1 and column + #word > across - 1 then
                row = row + 2
                column = 1 + math.floor(row / 2) % 3
                if column + #word > across - 1 then
                    column = 1
                end
            end
            placed[#placed + 1] = {row = row, column = column, word = word, number = i + 1}
            column = column + (#word + 1)
            i = i + 1
        end
    end
    do
        local r = 1
        while r <= row do
            local first = across
            local last = 0
            for ____, p in ipairs(placed) do
                if p.row == r then
                    first = math.min(first, p.column)
                    last = math.max(last, p.column + #p.word)
                end
            end
            local shift = math.max(
                1 - first,
                math.floor((across - last - first) / 2) + (r % 4 == 1 and -1 or 1)
            )
            local held = math.min(shift, across - 1 - last)
            for ____, p in ipairs(placed) do
                if p.row == r then
                    p.column = p.column + held
                end
            end
            r = r + 2
        end
    end
    return {placed = placed, rows = row + 2}
end
function ____exports.crossword(self, words, width, tallest)
    local across = 15
    local longest = 0
    for ____, word in ipairs(words) do
        longest = math.max(longest, #word)
    end
    across = math.max(
        across,
        math.min(24, longest + 2)
    )
    local laid = layWords(nil, words, across)
    while laid.rows * width / across > tallest and across < 34 do
        across = across + 1
        laid = layWords(nil, words, across)
    end
    local size = width / across
    local height = laid.rows * size
    local filled = {}
    do
        local i = 0
        while i < across * laid.rows do
            filled[#filled + 1] = false
            i = i + 1
        end
    end
    for ____, p in ipairs(laid.placed) do
        do
            local i = 0
            while i < #p.word do
                filled[p.row * across + p.column + i + 1] = true
                i = i + 1
            end
        end
    end
    local shapes = {{
        d = box(
            nil,
            0,
            0,
            width,
            height
        ),
        fill = "#111111"
    }}
    local letters = {}
    local open = ""
    do
        local row = 0
        while row < laid.rows do
            do
                local column = 0
                while column < across do
                    local above = row > 0 and filled[(row - 1) * across + column + 1]
                    local below = row < laid.rows - 1 and filled[(row + 1) * across + column + 1]
                    local spare = not filled[row * across + column + 1] and (above or below) and (column + row * 3) % 2 == 0 and scatter(nil, column * 7 + row) > 0.25
                    if filled[row * across + column + 1] or spare then
                        open = open .. box(
                            nil,
                            column * size + 0.6,
                            row * size + 0.6,
                            size - 1.2,
                            size - 1.2
                        ) .. " "
                    end
                    column = column + 1
                end
            end
            row = row + 1
        end
    end
    shapes[#shapes + 1] = {d = open, fill = "#FFFFFF"}
    for ____, p in ipairs(laid.placed) do
        letters[#letters + 1] = {
            x = (p.column + 0.09) * size,
            y = (p.row + 0.29) * size,
            text = tostring(p.number),
            size = size * 0.24,
            fill = "#111111",
            anchor = "start"
        }
        do
            local i = 0
            while i < #p.word do
                letters[#letters + 1] = {
                    x = (p.column + i + 0.5) * size,
                    y = (p.row + 0.83) * size,
                    text = __TS__StringCharAt(p.word, i),
                    size = size * 0.62,
                    fill = "#111111",
                    heavy = true
                }
                i = i + 1
            end
        end
    end
    return {width = width, height = height, shapes = shapes, letters = letters}
end
return ____exports
 end,
["src.lib.designs.flap.art"] = function(...) 
local function __TS__StringPosition(position, length)
    if position ~= position then
        return 0
    end
    if position >= length then
        return length
    end
    if position <= -length then
        return -length
    end
    return position >= 0 and math.floor(position) or math.ceil(position)
end
local function __TS__StringCharAt(self, pos)
    pos = __TS__StringPosition(pos, #self)
    if pos < 0 then
        return ""
    end
    return string.sub(self, pos + 1, pos + 1)
end
local ____exports = {}
local ____art = require("src.lib.designs.art")
local box = ____art.box
____exports.BOARD = "#17181B"
____exports.LEAF = "#2E3036"
____exports.AMBER = "#FFC72C"
local function flap(self, shapes, x, y, w, h)
    shapes[#shapes + 1] = {
        d = box(
            nil,
            x,
            y,
            w,
            h * 0.49
        ),
        fill = "#34373E"
    }
    shapes[#shapes + 1] = {
        d = box(
            nil,
            x,
            y + h * 0.51,
            w,
            h * 0.49
        ),
        fill = ____exports.LEAF
    }
end
local function hinge(self, shapes, x, y, w, h)
    shapes[#shapes + 1] = {
        d = box(
            nil,
            x,
            y + h * 0.49,
            w,
            math.max(0.6, h * 0.02)
        ),
        fill = ____exports.BOARD
    }
end
function ____exports.flaps(self, text, w, h, ink, cells)
    local shapes = {}
    local letters = {}
    local step = w + math.max(1, w * 0.09)
    do
        local i = 0
        while i < cells do
            flap(
                nil,
                shapes,
                i * step,
                0,
                w,
                h
            )
            local letter = __TS__StringCharAt(text, i)
            if letter ~= "" and letter ~= " " then
                letters[#letters + 1] = {
                    x = i * step + w / 2,
                    y = h * 0.79,
                    text = letter,
                    size = h * 0.8,
                    fill = ink,
                    heavy = true
                }
            end
            i = i + 1
        end
    end
    return {width = cells * step - (step - w), height = h, shapes = shapes, letters = letters}
end
function ____exports.sign(self, words, width)
    local across = 16
    local lines = {}
    do
        local step = 0
        while step < 30 do
            lines = {}
            local current = ""
            local longest = 0
            for ____, word in ipairs(words) do
                local next = current == "" and word or (current .. " ") .. word
                longest = math.max(longest, #word)
                if current ~= "" and #next > across then
                    lines[#lines + 1] = current
                    current = word
                else
                    current = next
                end
            end
            if current ~= "" then
                lines[#lines + 1] = current
            end
            if longest <= across and #lines <= math.max(2, across / 9) then
                break
            end
            across = across + 1
            step = step + 1
        end
    end
    local w = width / (across + (across - 1) * 0.09)
    local h = w * 1.42
    local shapes = {}
    local letters = {}
    do
        local r = 0
        while r < #lines do
            local row = ____exports.flaps(
                nil,
                lines[r + 1],
                w,
                h,
                "#FFFFFF",
                across
            )
            local down = r * h * 1.09
            do
                local i = 0
                while i < across do
                    flap(
                        nil,
                        shapes,
                        i * w * 1.09,
                        down,
                        w,
                        h
                    )
                    i = i + 1
                end
            end
            for ____, l in ipairs(row.letters or ({})) do
                letters[#letters + 1] = {
                    x = l.x,
                    y = l.y + down,
                    text = l.text,
                    size = l.size,
                    fill = l.fill,
                    heavy = true
                }
            end
            r = r + 1
        end
    end
    return {width = width, height = #lines * h * 1.09 - h * 0.09, shapes = shapes, letters = letters}
end
function ____exports.creases(self, art, rows)
    local shapes = {}
    local h = art.height / (rows + (rows - 1) * 0.09)
    do
        local r = 0
        while r < rows do
            hinge(
                nil,
                shapes,
                0,
                r * h * 1.09,
                art.width,
                h
            )
            r = r + 1
        end
    end
    return {width = art.width, height = art.height, shapes = shapes}
end
return ____exports
 end,
["src.lib.designs.jigsaw.art"] = function(...) 
local function __TS__NumberToFixed(self, fractionDigits)
    if math.abs(self) >= 1e+21 or self ~= self then
        return tostring(self)
    end
    local f = math.floor(fractionDigits or 0)
    if f < 0 or f > 99 then
        error("toFixed() digits argument must be between 0 and 99", 0)
    end
    return string.format(
        ("%." .. tostring(f)) .. "f",
        self
    )
end
local ____exports = {}
local ____art = require("src.lib.designs.art")
local curve = ____art.curve
____exports.PIECES = {
    "#2A7DE1",
    "#FFC83D",
    "#F4604F",
    "#2FA876",
    "#8C5BD6",
    "#FF8FB1"
}
____exports.INK = "#1D2A44"
____exports.pieceInk = function(____, number) return ((number - 1) % #____exports.PIECES == 1 or (number - 1) % #____exports.PIECES == 5) and ____exports.INK or "#FFFFFF" end
local function edge(self, x1, y1, x2, y2, way, knob)
    if way == 0 then
        return ((" L" .. __TS__NumberToFixed(x2, 2)) .. " ") .. __TS__NumberToFixed(y2, 2)
    end
    local length = math.sqrt((x2 - x1) ^ 2 + (y2 - y1) ^ 2)
    local ax, ay = (x2 - x1) / length, (y2 - y1) / length
    local ox, oy = ay * way * knob, -ax * way * knob
    local function at(____, along, out)
        return {x1 + (x2 - x1) * 0.5 + ax * along * knob + ox * out, y1 + (y2 - y1) * 0.5 + ay * along * knob + oy * out}
    end
    local steps = {
        {
            -0.55,
            0,
            -0.32,
            0.05,
            -0.36,
            0.28
        },
        {
            -0.42,
            0.45,
            -0.62,
            0.5,
            -0.62,
            0.78
        },
        {
            -0.62,
            1.12,
            -0.34,
            1.32,
            0,
            1.32
        },
        {
            0.34,
            1.32,
            0.62,
            1.12,
            0.62,
            0.78
        },
        {
            0.62,
            0.5,
            0.42,
            0.45,
            0.36,
            0.28
        },
        {
            0.32,
            0.05,
            0.55,
            0,
            0.9,
            0
        }
    }
    local sx, sy = table.unpack(
        at(nil, -0.9, 0),
        1,
        2
    )
    local d = ((" L" .. __TS__NumberToFixed(sx, 2)) .. " ") .. __TS__NumberToFixed(sy, 2)
    for ____, s in ipairs(steps) do
        local a, b = table.unpack(
            at(nil, s[1], s[2]),
            1,
            2
        )
        local c, e = table.unpack(
            at(nil, s[3], s[4]),
            1,
            2
        )
        local f, g = table.unpack(
            at(nil, s[5], s[6]),
            1,
            2
        )
        d = d .. curve(
            nil,
            a,
            b,
            c,
            e,
            f,
            g
        )
    end
    return (((d .. " L") .. __TS__NumberToFixed(x2, 2)) .. " ") .. __TS__NumberToFixed(y2, 2)
end
local function piece(self, x, y, w, h, ways, knob)
    return ((((((("M" .. __TS__NumberToFixed(x, 2)) .. " ") .. __TS__NumberToFixed(y, 2)) .. edge(
        nil,
        x,
        y,
        x + w,
        y,
        ways[1],
        knob
    )) .. edge(
        nil,
        x + w,
        y,
        x + w,
        y + h,
        ways[2],
        knob
    )) .. edge(
        nil,
        x + w,
        y + h,
        x,
        y + h,
        ways[3],
        knob
    )) .. edge(
        nil,
        x,
        y + h,
        x,
        y,
        ways[4],
        knob
    )) .. " Z"
end
local function side(____, n)
    return n % 2 == 0 and 1 or -1
end
function ____exports.puzzle(self, o, width, height)
    local count = #o.questions
    local rows = count <= 3 and 1 or (count <= 10 and 2 or 3)
    local shapes = {}
    local letters = {}
    local h = height / rows
    local made = 0
    do
        local r = 0
        while r < rows do
            local inRow = math.floor(count / rows) + (r < count % rows and 1 or 0)
            local total = 0
            do
                local i = 0
                while i < inRow do
                    total = total + math.sqrt(o.questions[made + i + 1].marks + 4)
                    i = i + 1
                end
            end
            local x = 0
            do
                local i = 0
                while i < inRow do
                    local w = width * math.sqrt(o.questions[made + i + 1].marks + 4) / total
                    local knob = math.min(w, h, 90) * 0.2
                    local colour = ____exports.PIECES[(made + i) % #____exports.PIECES + 1]
                    local ways = {
                        0,
                        i == inRow - 1 and 0 or side(nil, i + r),
                        0,
                        i == 0 and 0 or -side(nil, i - 1 + r)
                    }
                    shapes[#shapes + 1] = {
                        d = piece(
                            nil,
                            x,
                            r * h,
                            w,
                            h,
                            ways,
                            knob
                        ),
                        fill = colour,
                        stroke = "#FFFFFF",
                        width = 3
                    }
                    local size = math.min(44, h * 0.42)
                    letters[#letters + 1] = {
                        x = x + w / 2,
                        y = r * h + h / 2 + size * 0.35,
                        text = tostring(made + i + 1),
                        size = size,
                        fill = ____exports.pieceInk(nil, made + i + 1),
                        heavy = true
                    }
                    x = x + w
                    i = i + 1
                end
            end
            made = made + inRow
            r = r + 1
        end
    end
    local sofar = 0
    do
        local r = 0
        while r < rows - 1 do
            local inRow = math.floor(count / rows) + (r < count % rows and 1 or 0)
            local total = 0
            do
                local i = 0
                while i < inRow do
                    total = total + math.sqrt(o.questions[sofar + i + 1].marks + 4)
                    i = i + 1
                end
            end
            local x = 0
            do
                local i = 0
                while i < inRow do
                    local w = width * math.sqrt(o.questions[sofar + i + 1].marks + 4) / total
                    local knob = math.min(w, h, 90) * 0.2
                    local y = (r + 1) * h
                    local start = x + w * 0.5 - knob * 0.9
                    local tab = edge(
                        nil,
                        start + knob * 1.8,
                        y,
                        start,
                        y,
                        1,
                        knob
                    )
                    shapes[#shapes + 1] = {
                        d = (((((((("M" .. __TS__NumberToFixed(start + knob * 1.8, 2)) .. " ") .. __TS__NumberToFixed(y - 2, 2)) .. tab) .. " L") .. __TS__NumberToFixed(start, 2)) .. " ") .. __TS__NumberToFixed(y - 2, 2)) .. " Z",
                        fill = ____exports.PIECES[(sofar + i) % #____exports.PIECES + 1]
                    }
                    shapes[#shapes + 1] = {
                        d = ((("M" .. __TS__NumberToFixed(start + knob * 1.8, 2)) .. " ") .. __TS__NumberToFixed(y, 2)) .. tab,
                        stroke = "#FFFFFF",
                        width = 3
                    }
                    x = x + w
                    i = i + 1
                end
            end
            sofar = sofar + inRow
            r = r + 1
        end
    end
    return {width = width, height = height, shapes = shapes, letters = letters}
end
function ____exports.onePiece(self, number, size)
    local knob = size * 0.17
    local pad = knob * 1.4
    local n = number - 1
    local ways = {
        side(nil, n),
        side(nil, n + 1),
        side(nil, n),
        side(
            nil,
            math.floor(n / 2)
        )
    }
    local whole = size + pad * 2
    return {
        width = whole,
        height = whole,
        shapes = {{
            d = piece(
                nil,
                pad,
                pad,
                size,
                size,
                ways,
                knob
            ),
            fill = ____exports.PIECES[n % #____exports.PIECES + 1]
        }},
        letters = {{
            x = whole / 2,
            y = whole / 2 + size * 0.2,
            text = tostring(number),
            size = size * 0.58,
            fill = ____exports.pieceInk(nil, number),
            heavy = true
        }}
    }
end
return ____exports
 end,
["src.lib.designs.marble.art"] = function(...) 
local function __TS__NumberToFixed(self, fractionDigits)
    if math.abs(self) >= 1e+21 or self ~= self then
        return tostring(self)
    end
    local f = math.floor(fractionDigits or 0)
    if f < 0 or f > 99 then
        error("toFixed() digits argument must be between 0 and 99", 0)
    end
    return string.format(
        ("%." .. tostring(f)) .. "f",
        self
    )
end
local ____exports = {}
local ____art = require("src.lib.designs.art")
local box = ____art.box
local curve = ____art.curve
local INKS = {
    "#7A2331",
    "#F3E3C3",
    "#23476B",
    "#D79A3C",
    "#7A2331",
    "#2C2A33",
    "#F3E3C3",
    "#5E8C8A"
}
function ____exports.marbled(self, width, height, tooth, depth)
    local shapes = {{
        d = box(
            nil,
            0,
            0,
            width,
            height
        ),
        fill = INKS[8]
    }}
    local rows = math.ceil((height + depth * 2.4) / depth)
    do
        local r = 0
        while r < rows do
            local top = r * depth - depth * 2.4
            local drift = math.sin(r * 0.7) * depth * 0.5
            local function height1(____, x)
                return math.max(
                    0,
                    math.min(
                        height,
                        top + drift + math.sin(x / 61 + r * 0.24) * depth * 0.8 + math.sin(x / 23 + r * 0.11) * depth * 0.22
                    )
                )
            end
            local shift = r % 2 == 0 and 0 or tooth * 0.18
            local d = (("M0 " .. tostring(height)) .. " L0 ") .. __TS__NumberToFixed(
                height1(nil, 0),
                2
            )
            local x = -shift
            while x < width do
                local from = math.max(0, x)
                local middle = math.min(width, x + tooth / 2)
                local to = math.min(width, x + tooth)
                local peak = math.min(
                    height,
                    height1(nil, middle) + depth * 2.1
                )
                if middle > from then
                    d = d .. curve(
                        nil,
                        from + (middle - from) * 0.55,
                        height1(nil, from) + depth * 0.2,
                        middle - (middle - from) * 0.12,
                        peak - depth * 0.7,
                        middle,
                        peak
                    )
                end
                if to > middle then
                    d = d .. curve(
                        nil,
                        middle + (to - middle) * 0.12,
                        peak - depth * 0.7,
                        to - (to - middle) * 0.55,
                        height1(nil, to) + depth * 0.2,
                        to,
                        height1(nil, to)
                    )
                end
                x = x + tooth
            end
            d = d .. (((" L" .. tostring(width)) .. " ") .. tostring(height)) .. " Z"
            shapes[#shapes + 1] = {d = d, fill = INKS[r % #INKS + 1]}
            r = r + 1
        end
    end
    return {width = width, height = height, shapes = shapes}
end
return ____exports
 end,
["src.lib.designs.ruler.art"] = function(...) 
local ____exports = {}
local ____art = require("src.lib.designs.art")
local box = ____art.box
local line = ____art.line
local paperTotalOf = ____art.paperTotalOf
____exports.WOOD = "#F4C430"
____exports.INK = "#1E1E24"
function ____exports.wholeRuler(self, o, width, side)
    local total = paperTotalOf(nil, o)
    local unit = (width - side * 2) / total
    local shapes = {
        {
            d = box(
                nil,
                0,
                0,
                width,
                74
            ),
            fill = ____exports.WOOD
        },
        {
            d = box(
                nil,
                0,
                68,
                width,
                6
            ),
            fill = "#D9A814"
        }
    }
    local letters = {}
    local every = unit >= 13 and 1 or (unit >= 6 and 5 or 10)
    local ticks = ""
    local longs = ""
    do
        local i = 0
        while i <= total do
            local x = side + i * unit
            local long = i % 5 == 0
            if unit >= 3 or long then
                if long then
                    longs = longs .. line(
                        nil,
                        x,
                        0,
                        x,
                        22
                    ) .. " "
                else
                    ticks = ticks .. line(
                        nil,
                        x,
                        0,
                        x,
                        13
                    ) .. " "
                end
            end
            if unit >= 9 and i < total then
                ticks = ticks .. line(
                    nil,
                    x + unit / 2,
                    0,
                    x + unit / 2,
                    7
                ) .. " "
            end
            if i % every == 0 and (i == total or total - i >= every or every == 1) then
                letters[#letters + 1] = {
                    x = x,
                    y = 34,
                    text = tostring(i),
                    size = every == 1 and 9 or 11,
                    fill = ____exports.INK
                }
            end
            i = i + 1
        end
    end
    shapes[#shapes + 1] = {d = ticks, stroke = ____exports.INK, width = 0.9}
    shapes[#shapes + 1] = {d = longs, stroke = ____exports.INK, width = 1.4}
    local sofar = 0
    do
        local i = 0
        while i < #o.questions do
            local from = side + sofar * unit
            local wide = o.questions[i + 1].marks * unit
            sofar = sofar + o.questions[i + 1].marks
            shapes[#shapes + 1] = {
                d = box(
                    nil,
                    from + 1,
                    43,
                    wide - 2,
                    17
                ),
                fill = ____exports.INK
            }
            if wide > 11 then
                letters[#letters + 1] = {
                    x = from + wide / 2,
                    y = 55.7,
                    text = tostring(i + 1),
                    size = 12,
                    fill = ____exports.WOOD,
                    heavy = true
                }
            end
            i = i + 1
        end
    end
    return {width = width, height = 74, shapes = shapes, letters = letters}
end
function ____exports.stretch(self, o, number, width)
    local before = 0
    do
        local i = 0
        while i < number - 1 do
            before = before + o.questions[i + 1].marks
            i = i + 1
        end
    end
    local q = o.questions[number]
    local most = 1
    for ____, each in ipairs(o.questions) do
        most = math.max(most, each.marks)
    end
    local unit = math.min(24, (width - 16) / most)
    local wide = q.marks * unit + 16
    local shapes = {{
        d = box(
            nil,
            0,
            0,
            wide,
            25
        ),
        fill = ____exports.WOOD
    }}
    local letters = {}
    local ticks = ""
    local split = 0
    local longs = line(
        nil,
        8,
        0,
        8,
        12
    )
    for ____, part in ipairs(q.parts) do
        split = split + part
        longs = longs .. " " .. line(
            nil,
            8 + split * unit,
            0,
            8 + split * unit,
            12
        )
    end
    local every = unit >= 11 and 1 or 2
    do
        local i = 0
        while i <= q.marks do
            local x = 8 + i * unit
            ticks = ticks .. line(
                nil,
                x,
                0,
                x,
                7
            ) .. " "
            if i < q.marks then
                ticks = ticks .. line(
                    nil,
                    x + unit / 2,
                    0,
                    x + unit / 2,
                    3.8
                ) .. " "
            end
            if i % every == 0 or i == q.marks then
                if i == q.marks or every == 1 or q.marks - i >= 2 then
                    letters[#letters + 1] = {
                        x = x,
                        y = 21,
                        text = tostring(before + i),
                        size = 8,
                        fill = ____exports.INK
                    }
                end
            end
            i = i + 1
        end
    end
    shapes[#shapes + 1] = {d = ticks, stroke = ____exports.INK, width = 0.8}
    shapes[#shapes + 1] = {d = longs, stroke = ____exports.INK, width = 1.6}
    return {width = wide, height = 25, shapes = shapes, letters = letters}
end
return ____exports
 end,
["src.lib.designs.skyline.art"] = function(...) 
local ____exports = {}
local ____art = require("src.lib.designs.art")
local box = ____art.box
local circle = ____art.circle
____exports.NIGHT = "#241B3D"
____exports.SUNSET = "#F26B3A"
____exports.LAMP = "#FFD56B"
local TINTS = {"#241B3D", "#3A2A5C", "#5A2F5E"}
local function plan(self, marks, pane, between)
    local across = marks > 12 and 4 or (marks > 5 and 3 or 2)
    local rows = math.ceil(marks / across)
    return {across = across, rows = rows, wide = across * pane + (across + 1) * between, tall = rows * (pane * 1.3 + between) + between}
end
local function building(self, out, number, marks, x, ground, pane, between)
    local b = plan(nil, marks, pane, between)
    local roof = pane * 0.9
    local top = ground - b.tall - roof
    local ink = TINTS[(number - 1) % #TINTS + 1]
    local kind = (number - 1) % 5
    out[#out + 1] = {
        d = box(
            nil,
            x,
            top + roof,
            b.wide,
            b.tall
        ),
        fill = ink
    }
    if kind == 0 then
        out[#out + 1] = {
            d = ((((((((((("M" .. tostring(x)) .. " ") .. tostring(top + roof + 0.3)) .. " L") .. tostring(x + b.wide / 2)) .. " ") .. tostring(top - roof * 0.7)) .. " L") .. tostring(x + b.wide)) .. " ") .. tostring(top + roof + 0.3)) .. " Z",
            fill = ink
        }
    end
    if kind == 1 then
        out[#out + 1] = {
            d = (box(
                nil,
                x + b.wide * 0.18,
                top + roof * 0.4,
                b.wide * 0.64,
                roof * 0.7
            ) .. " ") .. box(
                nil,
                x + b.wide / 2 - 0.8,
                top - roof * 1.3,
                1.6,
                roof * 2
            ),
            fill = ink
        }
    end
    if kind == 2 then
        out[#out + 1] = {
            d = ((((((((((("M" .. tostring(x)) .. " ") .. tostring(top + roof + 0.3)) .. " L") .. tostring(x)) .. " ") .. tostring(top - roof * 0.2)) .. " L") .. tostring(x + b.wide)) .. " ") .. tostring(top + roof + 0.3)) .. " Z",
            fill = ink
        }
    end
    if kind == 3 then
        out[#out + 1] = {
            d = circle(nil, x + b.wide / 2, top + roof + 0.5, b.wide * 0.36),
            fill = ink
        }
    end
    if kind == 4 then
        out[#out + 1] = {
            d = (box(
                nil,
                x,
                top + roof * 0.5,
                b.wide * 0.3,
                roof * 0.6
            ) .. " ") .. box(
                nil,
                x + b.wide * 0.7,
                top + roof * 0.5,
                b.wide * 0.3,
                roof * 0.6
            ),
            fill = ink
        }
    end
    local d = ""
    do
        local i = 0
        while i < marks do
            local column = i % b.across
            local row = math.floor(i / b.across)
            d = d .. box(
                nil,
                x + between + column * (pane + between),
                ground - b.tall + between + row * (pane * 1.3 + between),
                pane,
                pane * 1.3
            ) .. " "
            i = i + 1
        end
    end
    out[#out + 1] = {d = d, fill = ____exports.LAMP}
    return b
end
function ____exports.skyline(self, o, width, height, side)
    local shapes = {}
    local letters = {}
    local ground = height - 26
    local count = #o.questions
    local pane = 24
    local between = 8
    local room = 0
    do
        local step = 0
        while step < 22 do
            local wide = 0
            local tall = 0
            for ____, q in ipairs(o.questions) do
                local b = plan(nil, q.marks, pane, between)
                wide = wide + b.wide
                tall = math.max(tall, b.tall + pane * 2.6)
            end
            room = width - side * 2 - wide
            if room >= (count - 1) * pane * 0.8 and tall < ground * 0.88 then
                break
            end
            pane = pane * 0.92
            between = between * 0.92
            step = step + 1
        end
    end
    shapes[#shapes + 1] = {
        d = circle(nil, width * 0.76, ground - height * 0.3, height * 0.27),
        fill = "#FFE3A3"
    }
    do
        local i = 0
        while i < 5 do
            shapes[#shapes + 1] = {
                d = box(
                    nil,
                    0,
                    ground - height * 0.24 + i * height * 0.052,
                    width,
                    1.2 + i * 0.9
                ),
                fill = ____exports.SUNSET
            }
            i = i + 1
        end
    end
    local x = side + (count == 1 and room / 2 or 0)
    local step = count > 1 and math.min(room / (count - 1), 90) or 0
    do
        local i = 0
        while i < count do
            local b = building(
                nil,
                shapes,
                i + 1,
                o.questions[i + 1].marks,
                x,
                ground,
                pane,
                between
            )
            letters[#letters + 1] = {
                x = x + b.wide / 2,
                y = height - 7.5,
                text = tostring(i + 1),
                size = 13,
                fill = "#FFFFFF",
                heavy = true
            }
            x = x + (b.wide + step)
            i = i + 1
        end
    end
    shapes[#shapes + 1] = {
        d = box(
            nil,
            0,
            ground,
            width,
            26.2
        ),
        fill = ____exports.NIGHT
    }
    return {width = width, height = height, shapes = shapes, letters = letters}
end
function ____exports.tower(self, number, marks)
    local pane = 6.4
    local between = 2.6
    local b = plan(nil, marks, pane, between)
    while b.tall > 54 do
        pane = pane * 0.88
        between = between * 0.88
        b = plan(nil, marks, pane, between)
    end
    local height = b.tall + pane * 2.4
    local shapes = {}
    building(
        nil,
        shapes,
        number,
        marks,
        0,
        height,
        pane,
        between
    )
    return {width = b.wide, height = height, shapes = shapes}
end
return ____exports
 end,
["src.lib.designs.sprig.art"] = function(...) 
local function __TS__NumberToFixed(self, fractionDigits)
    if math.abs(self) >= 1e+21 or self ~= self then
        return tostring(self)
    end
    local f = math.floor(fractionDigits or 0)
    if f < 0 or f > 99 then
        error("toFixed() digits argument must be between 0 and 99", 0)
    end
    return string.format(
        ("%." .. tostring(f)) .. "f",
        self
    )
end
local ____exports = {}
local ____art = require("src.lib.designs.art")
local curve = ____art.curve
local paperTotalOf = ____art.paperTotalOf
____exports.STEM = "#2F6B40"
____exports.LEAVES = {
    "#3E7C4F",
    "#86A94B",
    "#C9743A",
    "#5B8F8B",
    "#B9A13A",
    "#A4476A"
}
function ____exports.leaf(self, x, y, length, turn)
    local ax, ay = math.cos(turn), math.sin(turn)
    local ox, oy = -ay, ax
    local function at(____, along, out)
        return {x + (ax * along + ox * out) * length, y + (ay * along + oy * out) * length}
    end
    local x1, y1 = table.unpack(
        at(nil, 0.25, 0.3),
        1,
        2
    )
    local x2, y2 = table.unpack(
        at(nil, 0.7, 0.32),
        1,
        2
    )
    local tx, ty = table.unpack(
        at(nil, 1, 0),
        1,
        2
    )
    local x3, y3 = table.unpack(
        at(nil, 0.7, -0.32),
        1,
        2
    )
    local x4, y4 = table.unpack(
        at(nil, 0.25, -0.3),
        1,
        2
    )
    return ((((("M" .. __TS__NumberToFixed(x, 2)) .. " ") .. __TS__NumberToFixed(y, 2)) .. curve(
        nil,
        x1,
        y1,
        x2,
        y2,
        tx,
        ty
    )) .. curve(
        nil,
        x3,
        y3,
        x4,
        y4,
        x,
        y
    )) .. " Z "
end
function ____exports.branch(self, o, width, height, upto, bend)
    local total = paperTotalOf(nil, o)
    local shapes = {}
    local letters = {}
    local numbered = upto == 0
    local start = 6
    local unit = (width - start - 30) / total
    local reach = math.min(
        height * (numbered and 0.36 or 0.42),
        math.max(unit * 1.75, 9)
    )
    local middle = height * (numbered and 0.46 or 0.5)
    local function y(____, x)
        return middle + math.sin(x / width * math.pi * 2 + 0.6) * bend
    end
    local last = #o.questions
    if upto > 0 then
        last = upto
    end
    local marks = 0
    do
        local i = 0
        while i < last do
            marks = marks + o.questions[i + 1].marks
            i = i + 1
        end
    end
    local ____end = start + marks * unit + 4
    local d = "M0 " .. __TS__NumberToFixed(
        y(nil, 0),
        2
    )
    do
        local i = 1
        while i <= 40 do
            d = d .. ((" L" .. __TS__NumberToFixed(____end * i / 40, 2)) .. " ") .. __TS__NumberToFixed(
                y(nil, ____end * i / 40),
                2
            )
            i = i + 1
        end
    end
    shapes[#shapes + 1] = {d = d, stroke = ____exports.STEM, width = numbered and 2.4 or 1.6}
    local n = 0
    do
        local q = 0
        while q < last do
            local leaves = ""
            local from = start + n * unit
            do
                local i = 0
                while i < o.questions[q + 1].marks do
                    local x = start + (n + 0.4) * unit
                    local slope = math.atan(
                        y(nil, x + 1) - y(nil, x),
                        1
                    )
                    local up = n % 2 == 0 and -1 or 1
                    leaves = leaves .. ____exports.leaf(
                        nil,
                        x,
                        y(nil, x),
                        reach * (0.92 + 0.12 * math.sin(n * 2.3)),
                        slope + up * 0.92
                    )
                    n = n + 1
                    i = i + 1
                end
            end
            local now = numbered or q == last - 1
            shapes[#shapes + 1] = {d = leaves, fill = now and ____exports.LEAVES[q % #____exports.LEAVES + 1] or "#D5DFCF"}
            if numbered then
                letters[#letters + 1] = {
                    x = (from + start + n * unit) / 2,
                    y = math.min(
                        height - 3,
                        y(nil, (from + start + n * unit) / 2) + reach + 20
                    ),
                    text = tostring(q + 1),
                    size = 13,
                    fill = ____exports.STEM,
                    heavy = true
                }
            end
            q = q + 1
        end
    end
    return {width = width, height = height, shapes = shapes, letters = letters}
end
return ____exports
 end,
["src.lib.designs.stitch.art"] = function(...) 
local function __TS__StringPosition(position, length)
    if position ~= position then
        return 0
    end
    if position >= length then
        return length
    end
    if position <= -length then
        return -length
    end
    return position >= 0 and math.floor(position) or math.ceil(position)
end
local function __TS__StringCharAt(self, pos)
    pos = __TS__StringPosition(pos, #self)
    if pos < 0 then
        return ""
    end
    return string.sub(self, pos + 1, pos + 1)
end
local function __TS__NumberToFixed(self, fractionDigits)
    if math.abs(self) >= 1e+21 or self ~= self then
        return tostring(self)
    end
    local f = math.floor(fractionDigits or 0)
    if f < 0 or f > 99 then
        error("toFixed() digits argument must be between 0 and 99", 0)
    end
    return string.format(
        ("%." .. tostring(f)) .. "f",
        self
    )
end
local ____exports = {}
____exports.RED = "#BE2538"
____exports.BLUE = "#23507F"
____exports.CLOTH = "#FBF7EC"
local KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-&?!:'"
local FORMS = {
    "0E11111F111111",
    "1E11111E11111E",
    "0E11101010110E",
    "1E11111111111E",
    "1F10101E10101F",
    "1F10101E101010",
    "0E11101713110F",
    "1111111F111111",
    "0E04040404040E",
    "0702020202120C",
    "11121418141211",
    "1010101010101F",
    "111B1515111111",
    "11191513111111",
    "0E11111111110E",
    "1E11111E101010",
    "0E11111115120D",
    "1E11111E141211",
    "0F10100E01011E",
    "1F040404040404",
    "1111111111110E",
    "11111111110A04",
    "11111115151B11",
    "11110A040A1111",
    "11110A04040404",
    "1F01020408101F",
    "0E11131519110E",
    "040C040404040E",
    "0E11010204081F",
    "1F02040201110E",
    "02060A121F0202",
    "1F101E0101110E",
    "0608101E11110E",
    "1F010204080808",
    "0E11110E11110E",
    "0E11110F01020C",
    "0000001F000000",
    "0C12140815120D",
    "0E110102040004",
    "04040404040004",
    "00040400040400",
    "04040800000000"
}
local HEX = "0123456789ABCDEF"
local function bits(self, character)
    local found = (string.find(KEYS, character, nil, true) or 0) - 1
    local out = {}
    do
        local i = 0
        while i < 7 do
            out[#out + 1] = found < 0 and 0 or ((string.find(
                HEX,
                __TS__StringCharAt(FORMS[found + 1], i * 2),
                nil,
                true
            ) or 0) - 1) * 16 + ((string.find(
                HEX,
                __TS__StringCharAt(FORMS[found + 1], i * 2 + 1),
                nil,
                true
            ) or 0) - 1)
            i = i + 1
        end
    end
    return out
end
local function cross(self, column, row, size)
    local x, y = column * size, row * size
    local inset = size * 0.14
    local far = size - inset
    return ((((((((((((((("M" .. __TS__NumberToFixed(x + inset, 2)) .. " ") .. __TS__NumberToFixed(y + inset, 2)) .. " L") .. __TS__NumberToFixed(x + far, 2)) .. " ") .. __TS__NumberToFixed(y + far, 2)) .. " M") .. __TS__NumberToFixed(x + far, 2)) .. " ") .. __TS__NumberToFixed(y + inset, 2)) .. " L") .. __TS__NumberToFixed(x + inset, 2)) .. " ") .. __TS__NumberToFixed(y + far, 2)) .. " "
end
local function sew(self, text, column, row, size)
    local d = ""
    do
        local i = 0
        while i < #text do
            local rows = bits(
                nil,
                __TS__StringCharAt(text, i)
            )
            do
                local r = 0
                while r < 7 do
                    do
                        local c = 0
                        while c < 5 do
                            if math.floor(rows[r + 1] / 2 ^ (4 - c)) % 2 == 1 then
                                d = d .. cross(nil, column + i * 6 + c, row + r, size)
                            end
                            c = c + 1
                        end
                    end
                    r = r + 1
                end
            end
            i = i + 1
        end
    end
    return d
end
local function border(self, columns, row, size, flip)
    local red = ""
    local blue = ""
    local start = math.floor(columns % 8 / 2)
    do
        local c = 0
        while c < columns do
            local at = ((c - start) % 8 + 8) % 8
            local wave = at < 4 and at or 8 - at
            red = red .. cross(nil, c, row + (flip and 4 - wave or wave), size)
            if at == 0 then
                for ____, ____value in ipairs({
                    {0, 3},
                    {-1, 4},
                    {0, 4},
                    {1, 4},
                    {0, 5}
                }) do
                    local x = ____value[1]
                    local y = ____value[2]
                    if c + x >= 0 and c + x < columns then
                        blue = blue .. cross(nil, c + x, row + (flip and 4 - y or y), size)
                    end
                end
            end
            c = c + 1
        end
    end
    return {red = red, blue = blue}
end
function ____exports.sampler(self, words, width)
    local size = 4.6
    local lines = {}
    local columns = 0
    do
        local step = 0
        while step < 12 do
            columns = math.floor(width / size)
            local most = math.floor((columns - 2) / 6)
            lines = {}
            local current = ""
            for ____, word in ipairs(words) do
                local next = current == "" and word or (current .. " ") .. word
                if current ~= "" and #next > most then
                    lines[#lines + 1] = current
                    current = word
                else
                    current = next
                end
            end
            if current ~= "" then
                lines[#lines + 1] = current
            end
            local longest = 0
            for ____, l in ipairs(lines) do
                longest = math.max(longest, #l)
            end
            if longest <= most and #lines * size <= 14 then
                break
            end
            size = size * 0.9
            step = step + 1
        end
    end
    local rows = #lines * 10 + 17
    local words1 = ""
    do
        local i = 0
        while i < #lines do
            words1 = words1 .. sew(
                nil,
                lines[i + 1],
                math.floor((columns - #lines[i + 1] * 6 + 1) / 2),
                10 + i * 10,
                size
            )
            i = i + 1
        end
    end
    local top = border(
        nil,
        columns,
        0,
        size,
        false
    )
    local bottom = border(
        nil,
        columns,
        rows - 6,
        size,
        true
    )
    local thread = size * 0.27
    local shapes = {{d = top.red .. bottom.red, stroke = ____exports.RED, width = thread}, {d = top.blue .. bottom.blue, stroke = ____exports.BLUE, width = thread}, {d = words1, stroke = ____exports.BLUE, width = thread}}
    return {width = width, height = rows * size, shapes = shapes}
end
function ____exports.stitched(self, number, size)
    local text = tostring(number)
    return {
        width = (#text * 6 - 1) * size,
        height = 7 * size,
        shapes = {{
            d = sew(
                nil,
                text,
                0,
                0,
                size
            ),
            stroke = ____exports.RED,
            width = size * 0.3
        }}
    }
end
return ____exports
 end,
["src.lib.designs.tartan.art"] = function(...) 
local function __TS__CountVarargs(...)
    return select("#", ...)
end
local function __TS__SparseArrayNew(...)
    local sparseArray = {...}
    sparseArray.sparseLength = __TS__CountVarargs(...)
    return sparseArray
end
local function __TS__SparseArrayPush(sparseArray, ...)
    local args = {...}
    local argsLen = __TS__CountVarargs(...)
    local listLen = sparseArray.sparseLength
    for i = 1, argsLen do
        sparseArray[listLen + i] = args[i]
    end
    sparseArray.sparseLength = listLen + argsLen
end
local function __TS__SparseArraySpread(sparseArray)
    local _unpack = unpack or table.unpack
    return _unpack(sparseArray, 1, sparseArray.sparseLength)
end
local ____exports = {}
local ____art = require("src.lib.designs.art")
local box = ____art.box
____exports.THREADS = {
    "#1F4E3D",
    "#B3202A",
    "#1C2B4A",
    "#D99A2B",
    "#5B2A4C",
    "#2D6E8E"
}
____exports.CREAM = "#F4EBD8"
function ____exports.sett(self, o, length, ____repeat)
    local total = 0
    for ____, q in ipairs(o.questions) do
        total = total + q.marks
    end
    local count = #o.questions
    local pinline = math.min(2.2, ____repeat / (count * 12))
    local room = ____repeat / 2 - pinline * count
    local half = {}
    do
        local i = 0
        while i < count do
            half[#half + 1] = {
                wide = room * o.questions[i + 1].marks / math.max(1, total),
                ink = ____exports.THREADS[i % #____exports.THREADS + 1]
            }
            half[#half + 1] = {wide = pinline, ink = ____exports.CREAM}
            i = i + 1
        end
    end
    local out = {}
    local from = 0
    local forward = true
    while from < length do
        do
            local i = 0
            while i < #half do
                local stripe = forward and half[i + 1] or half[#half - 1 - i + 1]
                if from < length then
                    out[#out + 1] = {
                        from = from,
                        wide = math.min(stripe.wide, length - from),
                        ink = stripe.ink
                    }
                end
                from = from + stripe.wide
                i = i + 1
            end
        end
        forward = not forward
    end
    return out
end
function ____exports.tartan(self, o, width, height, ____repeat, thread)
    local shapes = {}
    for ____, s in ipairs(____exports.sett(nil, o, width, ____repeat)) do
        shapes[#shapes + 1] = {
            d = box(
                nil,
                s.from,
                0,
                s.wide + 0.2,
                height
            ),
            fill = s.ink
        }
    end
    local across = ____exports.sett(nil, o, height, ____repeat)
    local ____array_0 = __TS__SparseArrayNew(table.unpack(____exports.THREADS))
    __TS__SparseArrayPush(____array_0, ____exports.CREAM)
    for ____, ink in ipairs({__TS__SparseArraySpread(____array_0)}) do
        local d = ""
        do
            local y = 0
            while y < height do
                local colour = across[1].ink
                for ____, s in ipairs(across) do
                    if y >= s.from then
                        colour = s.ink
                    end
                end
                if colour == ink then
                    d = d .. box(
                        nil,
                        0,
                        y,
                        width,
                        math.min(thread, height - y)
                    ) .. " "
                end
                y = y + thread * 2
            end
        end
        if d ~= "" then
            shapes[#shapes + 1] = {d = d, fill = ink}
        end
    end
    return {width = width, height = height, shapes = shapes}
end
return ____exports
 end,
["src.lib.designs.latex-art"] = function(...) 
local ____exports = {}
do
    local ____art = require("src.lib.designs.constellation.art")
    ____exports.chart = ____art.chart
    ____exports.sky = ____art.sky
end
do
    local ____art = require("src.lib.designs.crossword.art")
    ____exports.crossword = ____art.crossword
end
do
    local ____art = require("src.lib.designs.flap.art")
    ____exports.creases = ____art.creases
    ____exports.flaps = ____art.flaps
    ____exports.sign = ____art.sign
end
do
    local ____art = require("src.lib.designs.jigsaw.art")
    ____exports.onePiece = ____art.onePiece
    ____exports.puzzle = ____art.puzzle
end
do
    local ____art = require("src.lib.designs.marble.art")
    ____exports.marbled = ____art.marbled
end
do
    local ____art = require("src.lib.designs.ruler.art")
    ____exports.stretch = ____art.stretch
    ____exports.wholeRuler = ____art.wholeRuler
end
do
    local ____art = require("src.lib.designs.skyline.art")
    ____exports.skyline = ____art.skyline
    ____exports.tower = ____art.tower
end
do
    local ____art = require("src.lib.designs.sprig.art")
    ____exports.branch = ____art.branch
end
do
    local ____art = require("src.lib.designs.stitch.art")
    ____exports.sampler = ____art.sampler
    ____exports.stitched = ____art.stitched
end
do
    local ____art = require("src.lib.designs.tartan.art")
    ____exports.tartan = ____art.tartan
end
return ____exports
 end,
}
local ____entry = require("src.lib.designs.latex-art", ...)
return ____entry
