local exec = require("exec")

local super = {"ctrl"}
local sucon = {"ctrl", "cmd"}

-- pass a list of arguments to omniwmctl
local function omniL(callback, ...)
  local omnipath = '/opt/homebrew/bin/omniwmctl'
  local task = hs.task.new(omnipath, callback or function(code, stdout, stderr)
    if code ~= 0 then
      hs.alert.show("omniwmctl error: " .. stderr)
    end
  end, {...})
  task:start()
  return task
end

-- split the string on spaces and pass the resulting list to omniL
local function omni(cmd, callback)
  local args = {}
  for word in cmd:gmatch("%S+") do
    table.insert(args, word)
  end
  return omniL(callback, table.unpack(args))
end

-- callback for omni("query windows --focused", centerFocusedWindow)
local function centerFocusedWindow(code, stdout, stderr)
  if code ~= 0 then
    hs.alert.show("omniwmctl error: " .. tostring(stderr))
    return
  end

  local ok, response = pcall(hs.json.decode, stdout)
  local result = ok and type(response) == "table" and response.result
  local windows = type(result) == "table" and type(result.payload) == "table"
    and result.payload.windows
  local window = type(windows) == "table" and windows[1]
  if type(window) ~= "table" or type(window.mode) ~= "string" then
    hs.alert.show("omniwmctl error: invalid focused window response")
    return
  end

  if window.mode == "tiling" then
    omni("command align-column center")
  else
    local focusedWindow = hs.window.focusedWindow()
    if not focusedWindow then
      hs.alert.show("No focused window to center")
      return
    end
    focusedWindow:centerOnScreen(nil, true, 0)
  end
end

-- vim keybindings for focus and move windows
hs.hotkey.bind(super, "h", function() omni("command focus left") end)
hs.hotkey.bind(super, "j", function() omni("command focus-window-or-workspace-down") end)
hs.hotkey.bind(super, "k", function() omni("command focus-window-or-workspace-up") end)
hs.hotkey.bind(super, "l", function() omni("command focus right") end)
hs.hotkey.bind(sucon, "h", function() omni("command move-column left") end)
hs.hotkey.bind(sucon, "j", function() omni("command move down") end)
hs.hotkey.bind(sucon, "k", function() omni("command move up") end)
hs.hotkey.bind(sucon, "l", function() omni("command move-column right") end)

-- center the focused window (tiling or floating)
hs.hotkey.bind(super, "c", function() omni("query windows --focused", centerFocusedWindow) end)
