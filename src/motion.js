// An exact critically damped step with a bounded chase speed. It keeps
// trackpad reversals continuous and avoids skipping the whole village on a flick.
export function follow(initial) {
  let travel = initial,
    velocity = 0
  return (goal, dt, immediate = false) => {
    if (immediate || (Math.abs(goal - travel) < 0.00015 && Math.abs(velocity) < 0.0015)) {
      velocity = 0
      travel = goal
      return travel
    }
    const frequency = 13
    const error = travel - goal
    const offset = Math.sign(error) * Math.min(Math.abs(error), 0.68 + 0.23 * Math.abs(error))
    const impulse = velocity + offset * frequency
    const decay = Math.exp(-frequency * dt)
    travel += (offset + impulse * dt) * decay - offset
    velocity = (velocity - frequency * impulse * dt) * decay
    return travel
  }
}
