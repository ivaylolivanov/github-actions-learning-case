import requests
import time
import os


def ping_url(url: str, delay: int, max_trials: int):
    """
    A function that pings a URL, delays and tries again.

    Keyword Arguments:
    url        -- A string remote location.
    delay      -- Time between tries.
    max_trials -- Maximum tries to reach the address.
    """
    tried: int = 0
    while tried < max_trials:
        try:
            response = requests.get(url)
            if response.status_code == requests.codes.ok:
                print(f"{url} was reached successfully reached! Closing ...")
                return True
        except requests.ConnectionError:
            print(f"Failed to reach {url}, retrying in {delay} ...")
            time.sleep(delay)
            tried += 1
        except requests.exceptions.MissingSchema:
            print(f"Inavlid URL format: {url}.")
            return False

    return False


def write2outputs(key: str, value: bool):
    """Writes the result to the GitHub Custom Actions's output."""
    outputs_location = os.getenv('GITHUB_OUTPUT')
    with open(outputs_location, 'a') as outputs_fh:
        outputs_fh.write(f'{key}={value}')


def run() -> bool:
    """GitHub's Custom docker action entrypoint. """
    url        = os.getenv('INPUT_URL')
    max_trials = int(os.getenv('INPUT_MAX_TRIALS'))
    delay      = int(os.getenv('INPUT_DELAY'))

    ping_failed = not ping_url(url, max_trials, delay)
    if ping_failed:
        write2outputs('url-reachable', False)
        raise ConnectionError(f'Failed to reach {url}')

    write2outputs('url-reachable', True)


if __name__ == "__main__":
    run()
